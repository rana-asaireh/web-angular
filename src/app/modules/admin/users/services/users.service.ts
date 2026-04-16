import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import {
	FilterStatusOptions,
	Role,
	UserDelegationPayload,
	User,
	UserEventCalendar,
	UserSchedule,
	UserScheduleStatus,
	UserGroupList,
	BulkUserPayload,
	ImportUserError,
	InternalCandidateResponse,
} from '@shared/models/user.model';
import { ApiResponse } from '@shared/models/api-response';
import { WorkExperience } from '@shared/models/work-experience.model';
import { Admin } from '@shared/models/admin.model';
import { FormGroup } from '@angular/forms';
import { yearMonthDay } from '@shared/utilities/dates';
import { Option } from '@shared/models/dynamic-input.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import {} from '@shared/components/form-inputs/input-base';
import { EMAIL_REGEX } from '@shared/constants/regex';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { INTERVIEW_GROUP_TYPE } from '@shared/constants/interviews';
import { JobSeeker } from '@shared/models/applicant';

@Injectable({
	providedIn: 'root',
})
export class UsersService {
	constructor(
		private http: HttpClient,
		private fullNamePipe: FullNamePipe,
		private translateService: TranslateService,
	) {}

	getUsersList(params?: { [param: string]: number | string | string[] | boolean | undefined }): Observable<any> {
		if (params) {
			Object.keys(params).forEach(param => {
				if (params[param] === undefined || params[param] === null) {
					delete params[param];
				}
			});
		}
		return this.http.get(`${apiPaths.admin.users.list}`, {
			params: {
				...params,
				...(!params?.is_delegated && {
					status: params?.status?.toString() || params?.filter?.toString() || FilterStatusOptions.ACTIVE,
				}),
				page: params?.page?.toString() || '1',
				name: params?.name?.toString() || params?.query?.toString() || '',
				email: params?.email?.toString() || params?.query?.toString() || '',
				org_structures: params?.org_structures || [],
				roles: params?.roles || [],
			},
		});
	}
	getUserData(id: string): Observable<Admin> {
		return this.http.get<Admin>(`${apiPaths.admin.users.find}/${id}`);
	}

	createUser(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.users.create}`, data);
	}

	updateUser(id: string, data: {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.users.update}/${id}`, data);
	}

	deleteUser(id: string, restored: boolean = false): Observable<any> {
		return this.http.delete(`${apiPaths.admin.users.delete}/${id}?_restore=${restored}`);
	}
	getRolesList(name?: string): Observable<any> {
		let url = apiPaths.admin.roles;
		if (name) {
			url += `?name=${name}`;
		}
		return this.http.get(url);
	}
	getRole(id: string): Observable<Role> {
		return this.http.get<Role>(apiPaths.admin.role.replace('{id}', id));
	}

	getAdminWithRole(role: string, params: { name: string; value: string }[] = []): Observable<any> {
		let httpParams = new HttpParams();
		params.forEach(param => {
			httpParams = httpParams.append(param.name, param.value);
		});
		return this.http.get(`${apiPaths.admin.users.find}?role_key=${role}`, { params: httpParams });
	}

	getAdminWithRoleWithGroups({
		role,
		params,
		jobPost,
		isHiringManagerGroupEnabled = false,
	}: {
		role: string;
		params?: { term?: string; status?: string };
		jobPost?: JobPostGETModel;
		isHiringManagerGroupEnabled?: boolean;
	}): Observable<UserGroupList> {
		const queryParams = params ? { params } : {};
		return this.http
			.get<UserGroupList>(`${apiPaths.admin.users.findWithGroups}?role_key=${role}`, queryParams)
			.pipe(
				map((res: UserGroupList) => {
					if (isHiringManagerGroupEnabled && jobPost) {
						this.assignHiringManagersToSpecialGroup({ response: res, jobPost });
					}
					return res;
				}),
			);
	}

	updateProfilePicture(profilePicture: string): Observable<any> {
		return this.http.put(apiPaths.admin.users.updateProfilePicture, { profile_picture: profilePicture });
	}

	getMyProfile(): Observable<User> {
		return this.http.get<User>(apiPaths.admin.users.myProfile);
	}

	updateMicrosoftAuthentication(action: string, data: { code?: string }): Observable<void> {
		return this.http.put<void>(apiPaths.admin.users.updateMicrosoftAuth.replace('{action}', action), data);
	}

	getSchedule(body: UserSchedule): Observable<UserScheduleStatus[]> {
		return this.http.post<UserScheduleStatus[]>(apiPaths.admin.users.getSchedule, body);
	}

	getCalendarView(params: {
		start_date: string;
		end_date: string;
		'interviewers[]': string[];
	}): Observable<UserEventCalendar[]> {
		return this.http.get<UserEventCalendar[]>(apiPaths.admin.users.getCalendarView, { params });
	}

	exportExcelAdmins(params: HttpParams): Observable<ApiResponse> {
		return this.http.get<ApiResponse>(apiPaths.admin.users.exportAdmins, { params });
	}

	getLatestWorkExperience(workExperiences: WorkExperience[]): WorkExperience {
		const sortedWorkExperiences = workExperiences.sort((itemA: any, itemB: any) => {
			const firstItem: any = new Date(itemA.start_date);
			const secondItem: any = new Date(itemB.start_date);
			return secondItem - firstItem;
		});
		return (
			sortedWorkExperiences?.find((item: any) => item.default) ||
			sortedWorkExperiences?.find((item: any) => item.currently_working) ||
			sortedWorkExperiences?.[0]
		);
	}

	updateUserDelegation({ userId, payload }: { userId: string; payload: UserDelegationPayload }): Observable<User> {
		return this.http.put<User>(apiPaths.admin.users.updateDelegation.replace('{id}', userId), payload);
	}

	generateUserDelegationPayload({
		delegateUserFormGroup,
	}: {
		delegateUserFormGroup: FormGroup;
	}): UserDelegationPayload {
		const delegateUserFormGroupValue = delegateUserFormGroup.value;
		const not_specified = !!delegateUserFormGroupValue.not_specified;
		const delegatee = delegateUserFormGroupValue.delegatee;
		return {
			roles: delegateUserFormGroupValue.roles,
			...(delegatee && { delegatee }),
			delegation_from: yearMonthDay(delegateUserFormGroupValue.delegation_from),
			...(!not_specified && { delegation_to: yearMonthDay(delegateUserFormGroupValue.delegation_to) }),
			not_specified,
		};
	}

	loginCheck(): Observable<ApiResponse> {
		return this.http.get<ApiResponse>(apiPaths.admin.users.loginCheck);
	}

	checkIfInternalCandidate({ email }: { email: string }): Observable<InternalCandidateResponse> {
		return this.http.post<InternalCandidateResponse>(apiPaths.admin.users.isInternalCandidate, { email });
	}

	mapUsersToOptions(users: User[] | Admin[]): Option[] {
		return users.map(user => {
			return {
				_id: user._id,
				option: this.fullNamePipe.transform(user),
				searchKeywords: user.email,
			};
		});
	}

	mapUsersToCurrentOptions(users: User[] | Admin[]): { id: number; key: string; value: string }[] {
		return users.map(user => {
			return {
				id: -1,
				key: user._id,
				value: this.fullNamePipe.transform(user),
			};
		});
	}

	//TODO : move it to dynamic input service
	validateEmail(email: string): Promise<string> {
		const sanitizedEmail = email?.trim();
		if (EMAIL_REGEX.test(sanitizedEmail?.toLowerCase())) {
			return Promise.resolve(sanitizedEmail);
		}

		return Promise.reject();
	}

	getUsersTemplate(): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.users.downloadUsersTemplate);
	}

	importUsers(
		payload: BulkUserPayload[],
	): Observable<{
		message?: 'file imported Successfully';
		errors?: ImportUserError[];
	}> {
		return this.http.post(apiPaths.admin.users.importUsers, payload);
	}

	getUserFullNameWithDelegate({ user, delegatee }: { user?: Admin | any; delegatee?: Admin }): string {
		const userFullName = user?.full_name;
		const delegateeUserFullName = delegatee?.full_name || user?.delegatee?.full_name;

		return `${delegateeUserFullName || userFullName || ''}${
			delegateeUserFullName
				? `${this.translateService.instant('others.comma_v4')} ${this.translateService.instant(
						'others.on_behalf',
				  )} ${userFullName}`
				: ``
		}`;
	}

	assignHiringManagersToSpecialGroup({
		response,
		jobPost,
	}: {
		response: UserGroupList;
		jobPost: JobPostGETModel;
	}): void {
		const specialGroupIndex = response.docs.findIndex(group => group.type === INTERVIEW_GROUP_TYPE.SPECIAL_GROUP);
		const specialGroup = specialGroupIndex !== -1 ? response.docs[specialGroupIndex] : undefined;
		const { hiringManagers } = this.getHiringManagersFromJobPost({ jobPost });

		if (specialGroup) {
			if (hiringManagers.length > 0) {
				if (!specialGroup.admins) {
					specialGroup.admins = [];
				}
				specialGroup.admins.push(...hiringManagers);
			} else {
				response.docs.splice(specialGroupIndex, 1);
			}
		}
	}

	getHiringManagersFromJobPost({
		jobPost,
	}: {
		jobPost: JobPostGETModel;
	}): { hiringManagersOptions?: Option[]; hiringManagers: Admin[] } {
		const hiringManagersIds: string[] = [];
		const hiringManagersOptions: Option[] = [];
		const hiringManagers: Admin[] = [];
		jobPost?.basic_details?.hiring_managers?.forEach(hiringManager => {
			if (hiringManager.admins) {
				hiringManager.admins.forEach((admin: Admin) => {
					if (admin._id && !hiringManagersIds.includes(admin._id)) {
						hiringManagersIds.push(admin._id);
						hiringManagersOptions.push({ _id: admin._id, option: admin.full_name });
						hiringManagers.push(admin);
					}
				});
			}
		});

		return { hiringManagers, hiringManagersOptions };
	}

	getUserReligion({ jobseeker }: { jobseeker: JobSeeker }): string {
		const religion =
			jobseeker?.custom_fields?._religion_dropdown_list ||
			jobseeker?.custom_fields?._religion_dropdown_values ||
			{};
		return religion?.job_seeker || religion?.name || religion || '';
	}
}
