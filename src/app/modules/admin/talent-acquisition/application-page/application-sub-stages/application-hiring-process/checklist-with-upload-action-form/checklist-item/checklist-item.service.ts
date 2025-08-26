import { InputBase } from '@shared/components/form-inputs/input-base';
import { ActionCategory, Approver, CheckListItem, InchargeLevels } from '@shared/models/stages.model';
import { Injectable } from '@angular/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Applicant } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { IN_CHARGE, USER_TYPES } from '@shared/constants/users';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { TranslateService } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EditInchargeModalComponent } from './edit-incharge-modal/edit-incharge-modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { User } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class ChecklistItemService {
	userId = '';
	constructor(
		private currentUserService: CurrentUserService,
		private usersService: UsersService,
		private translateService: TranslateService,
		private http: HttpClient,
		private modalService: NgbModal,

		private toastService: ToastService,
	) {
		this.userId = this.currentUserService.getUserData().user._id;
	}

	getItemInput(item: CheckListItem): InputBase {
		if (item.document) {
			return new FileUpload({
				key: 'file',
				label: 'upload',
				validation: { required: false },
				config: {
					accept: '*',
					hideTopLabel: true,
					fileUploadType: 'as-button',
					showPreviewContainer: false,
					fileUploadBtnSize: 'btn-md',
					fileUploadBtnWithoutInputLabel: true,
				},
			});
		}

		return new Checkbox({
			key: item.name,
			value: false,
			label: item.name,
			config: {
				hideTopLabel: true,
			},
		});
	}

	isApproverHasInChargeRole({ approvers, inChargeRole }: { approvers: string[]; inChargeRole: string }): boolean {
		return approvers?.some(approver => approver === inChargeRole) || false;
	}
	isCurrentUserInOfficerApprovers({ officerApprovers }: { officerApprovers: User[] | undefined }): boolean {
		return !!officerApprovers?.some(({ _id }) =>
			this.currentUserService.isCurrentUserOrOnBehalfUserExist({ targetUserId: _id }),
		);
	}

	showChecklistItem({
		item,
		jobPost,
		application,
		withFilteration,
	}: {
		item: CheckListItem;
		jobPost: JobPostGETModel | null;
		application: Applicant;
		withFilteration?: boolean;
	}): boolean {
		const hasHiringProcessPermission = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS,
		);
		const isRecruiter = this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);
		const { request_on_demand, on_demand, assign_incharge_during_hiring_process, defined_incharge } = item || {};
		if (
			(request_on_demand && !on_demand?.shared) ||
			(assign_incharge_during_hiring_process && !defined_incharge?.defined)
		) {
			return hasHiringProcessPermission || isRecruiter;
		}

		// check if job post location match
		const matchedProjectLocation = item?.project_locations?.some(
			(location: any) => location._id === jobPost?.extra_details?.job_country?._id,
		);
		// check if candidate nationality matches
		const candidateNationalityMatched = item?.candidate_nationalities?.some(
			(nationality: any) =>
				nationality._id === (application.jobseeker.nationality?._id || application.jobseeker.nationality),
		);
		// check if candidate country of residence matches
		const candidateCountryOfResidenceMatched = item?.countries_of_residence?.some(
			(country: any) =>
				country._id ===
				(application.jobseeker.current_country_of_residence?._id ||
					application.jobseeker.current_country_of_residence),
		);
		if (item.actions?.[0]?.created_by?._id?._id === this.userId) {
			return true;
		}

		if (
			// if exclude and not match or not exclude and match or no locations selected at all
			((item.exclude_project_locations && !matchedProjectLocation) ||
				(!item.exclude_project_locations && matchedProjectLocation) ||
				!item?.project_locations?.length) &&
			// if exclude and not match or not exclude and match or no nationalities selected at all
			((item.exclude_candidate_nationalities && !candidateNationalityMatched) ||
				(!item.exclude_candidate_nationalities && candidateNationalityMatched) ||
				!item?.candidate_nationalities?.length) &&
			// if exclude and not match or not exclude and match or no countries selected at all
			((item.exclude_countries_of_residence && !candidateCountryOfResidenceMatched) ||
				(!item.exclude_countries_of_residence && candidateCountryOfResidenceMatched) ||
				!item?.countries_of_residence?.length) &&
			// check if salary scale units in checklist item exact matches salary scale units in jobPost
			(!item.salary_scale_units?.length ||
				item.salary_scale_units?.length ===
					jobPost?.extra_details.salary_scale_units?.filter(unit =>
						item.salary_scale_units?.some(
							unitItem =>
								unitItem?.level === (unit?.level?._id || unit.level) && unitItem._id === unit._id,
						),
					)?.length)
		) {
			//check if the current incharge user did the action before
			if (this.isCurrentUserIncharge({ checklistItem: item, isCompletedHisAction: true })) {
				return true;
			}
			// return true if the current user role is listed in the "incharge" roles
			// if super admin, can do anything, if recruiter, need to see it to approve/reject

			if (
				this.currentUserService.isSuperAdmin() ||
				(!withFilteration &&
					(isRecruiter ||
						this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
						this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION)))
			) {
				return true;
			}
			// check for recruiter
			if (withFilteration && isRecruiter) {
				const recruiterKey = IN_CHARGE.RECRUITER;
				const isCurrentUserIn = (officers?: { _id: string }[]) =>
					officers?.some(({ _id }) =>
						this.currentUserService.isCurrentUserOrOnBehalfUserExist({ targetUserId: _id }),
					) ?? false;

				const isInchargeRecruiter =
					item?.incharge?.includes(recruiterKey) && isCurrentUserIn(item?.incharge_officers);

				const isApproverRecruiter =
					item?.current_approver?.approvers?.includes(recruiterKey) &&
					isCurrentUserIn(item?.current_approver?.officer_approvers);

				return isInchargeRecruiter || isApproverRecruiter;
			}
			// check for agency
			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				return (
					item?.incharge?.includes(USER_TYPES.AGENCY) ||
					item?.current_approver?.approvers?.includes(IN_CHARGE.AGENCY)
				);
			}
			// check for jobseeker
			if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
				return (
					item.available_for_job_seeker ||
					item?.incharge?.some(incharge => incharge === IN_CHARGE.CANDIDATE) ||
					item?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.CANDIDATE)
				);
			}
			// check for officer
			if (this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key)) {
				const hasOfficerInCharge = this.isApproverHasInChargeRole({
					approvers: item?.incharge,
					inChargeRole: IN_CHARGE.OFFICER,
				});
				const hasOfficerApprover = this.isApproverHasInChargeRole({
					approvers: item?.current_approver?.approvers,
					inChargeRole: IN_CHARGE.OFFICER,
				});

				const isUserInInchargeOfficers =
					hasOfficerInCharge &&
					this.isCurrentUserInOfficerApprovers({ officerApprovers: item?.incharge_officers });

				const isUserInApproverOfficers =
					hasOfficerApprover &&
					this.isCurrentUserInOfficerApprovers({
						officerApprovers: item?.current_approver?.officer_approvers,
					});
				if (isUserInInchargeOfficers || isUserInApproverOfficers) {
					return true;
				}
			}
			// check for hiring manager
			if (this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key)) {
				const hasHiringManagerInCharge = this.isApproverHasInChargeRole({
					approvers: item?.incharge,
					inChargeRole: IN_CHARGE.HIRING_MANAGER,
				});

				const hasHiringManagerApprover = this.isApproverHasInChargeRole({
					approvers: item?.current_approver?.approvers,
					inChargeRole: IN_CHARGE.HIRING_MANAGER,
				});

				if (hasHiringManagerInCharge || hasHiringManagerApprover) {
					return true;
				}
			}
		}
		return false;
	}

	fillItems({
		category,
		application,
		jobPost,
		checklistValues,
		withFilteration,
	}: {
		category: ActionCategory;
		application: Applicant;
		jobPost: JobPostGETModel;
		checklistValues: ChecklistResponse[];
		withFilteration?: boolean;
	}): ActionCategory {
		const checkListWithCurrentApprover = category?.check_list?.map((checkListItem: CheckListItem) => {
			const {
				incharge,
				incharge_officers,
				incharge_levels,
				current_approver,
				can_confirm,
				actions,
				cc_stakeholders_roles = [],
				on_demand,
				defined_incharge,
				level1_incharge,
				level2_incharge,
			} =
				checklistValues?.find(checklistValuesItem => checklistValuesItem?.checklist?._id === checkListItem?._id)
					?.checklist || {};

			return {
				...checkListItem,
				incharge: incharge || checkListItem?.incharge,
				incharge_officers: incharge_officers || checkListItem?.incharge_officers,
				incharge_levels: incharge_levels || checkListItem?.incharge_levels,
				current_approver: current_approver as Approver,
				can_confirm: can_confirm || checkListItem?.can_confirm,
				cc_stakeholders_roles,
				actions: actions || [],
				on_demand,
				defined_incharge,
				level1_incharge: level1_incharge || checkListItem?.level1_incharge,
				level2_incharge: level2_incharge || checkListItem?.level2_incharge,
			};
		});
		category = {
			...category,
			check_list:
				checkListWithCurrentApprover?.filter(item => {
					if (item && item.input_definition) {
						item.input_definition.value = item.input_definition.answer;
					}
					return this.showChecklistItem({ item, jobPost, application, withFilteration });
				}) || [],
		};

		return category;
	}

	// return true if the current user role is listed in the "incharge" roles
	isCurrentUserIncharge(data: { checklistItem: CheckListItem; isCompletedHisAction?: boolean }): boolean {
		const allowedUsers: string[] = [];
		// check if recruiter
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)) {
			allowedUsers.push(IN_CHARGE.RECRUITER);
		}
		// check if candidate
		if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			allowedUsers.push(IN_CHARGE.CANDIDATE);
		}
		// check if agency
		if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			allowedUsers.push(IN_CHARGE.AGENCY);
		}

		// check if hiring manager
		if (this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key)) {
			allowedUsers.push(IN_CHARGE.HIRING_MANAGER);
		}
		if (data?.isCompletedHisAction) {
			return this.isCurrentUserDidActionOrIncharge({ checklistItem: data.checklistItem, allowedUsers });
		}
		return (
			!!data.checklistItem.incharge.some((incharge: string) => allowedUsers.includes(incharge)) ||
			this.isCurrentUserInchargeOfficer({ checklistItem: data.checklistItem })
		);
	}

	isCurrentUserInchargeOfficer({ checklistItem }: { checklistItem: CheckListItem }): boolean {
		return !!checklistItem?.incharge_officers?.some(officer =>
			this.currentUserService.isCurrentUserOrOnBehalfUserExist({ targetUserId: officer?._id }),
		);
	}

	isCurrentUserDidActionOrIncharge({
		checklistItem,
		allowedUsers,
	}: {
		checklistItem: CheckListItem;
		allowedUsers: string[];
	}): boolean {
		return (
			checklistItem.incharge_levels
				?.filter(level => level?.status === 'COMPLETED')
				?.some(
					level =>
						level.incharge?.some(inchargeUser => allowedUsers.includes(inchargeUser)) ||
						level.incharge_officers?.some(officerId =>
							this.currentUserService.isCurrentUserOrOnBehalfUserExist({ targetUserId: officerId }),
						),
				) || !!checklistItem.incharge.some((incharge: string) => allowedUsers.includes(incharge))
		);
	}

	getShareInchargeOptions({ checklistItem }: { checklistItem: CheckListItem }): Option[] {
		const { document, two_way_upload, level1_incharge, incharge, incharge_officers } = checklistItem;
		let inchargeRoles: string[] = [];
		if (document && two_way_upload) {
			inchargeRoles = level1_incharge || [];
		} else {
			inchargeRoles = incharge;
		}

		return [
			...inchargeRoles
				.filter(inchargeItem => inchargeItem !== IN_CHARGE.OFFICER)
				.map(inchargeItem => {
					return {
						_id: inchargeItem,
						option: this.translateService.instant(`settings.stages_builder.${inchargeItem.toLowerCase()}`),
					};
				}),
			...this.usersService.mapUsersToOptions(incharge_officers || []),
		];
	}

	shareChecklistItem({
		id,
		incharge,
		stage_id,
		category_id,
		checklist_id,
	}: {
		id: string;
		incharge: string[];
		stage_id: string;
		category_id: string;
		checklist_id: string;
	}): Observable<CheckListItem> {
		return this.http.put<CheckListItem>(apiPaths.admin.talentAcquisition.shareChecklistItem.replace('{id}', id), {
			incharge,
			stage_id,
			category_id,
			checklist_id,
		});
	}
	defineInchargeUsers(payload: {
		jobApplicationId: string;
		incharge_levels: InchargeLevels[];
		incharge?: string[];
		incharge_officers?: string[];
		stage_id: string;
		category_id: string;
		checklist_id: string;
		level1_incharge?: string[];
		level2_incharge?: string[];
	}): Observable<CheckListItem> {
		return this.http.put<CheckListItem>(
			apiPaths.admin.talentAcquisition.defineIncharge.replace('{id}', payload.jobApplicationId),
			payload,
		);
	}

	openEditInchargeModal({
		checklistItem,
		stage_id,
		category_id,
		jobApplicationId,
		onSubmit,
	}: {
		checklistItem: CheckListItem;
		stage_id: string;
		category_id: string;
		jobApplicationId: string;
		onSubmit: () => void;
	}): void {
		const modalRef = this.modalService.open(EditInchargeModalComponent);
		const componentInstance = modalRef.componentInstance;

		componentInstance.checklistItem = checklistItem;
		componentInstance.isTwoWayUpload = checklistItem.two_way_upload;

		componentInstance.formSubmitted.subscribe((inchargeLevels: InchargeLevels[]) => {
			componentInstance.isLoading = true;

			const formattedData = this.getFormattedInchargeData({
				isTwoWayUpload: checklistItem.two_way_upload,
				levels: inchargeLevels,
			});

			const { _id: checklist_id } = checklistItem;

			this.defineInchargeUsers({
				incharge_levels: inchargeLevels,
				stage_id,
				category_id,
				jobApplicationId,
				checklist_id,
				...formattedData,
			})
				.subscribe(() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('talent_acquisition.incharge_defined_successfully'),
					});
					modalRef.close();
					onSubmit();
				})
				.add(() => {
					componentInstance.isLoading = false;
				});
		});
	}

	private getFormattedInchargeData({
		isTwoWayUpload,
		levels,
	}: {
		isTwoWayUpload: boolean;
		levels: InchargeLevels[];
	}) {
		const [level1, level2] = levels;
		const { incharge: level1Incharge = [], incharge_officers: level1Officers = [] } = level1 || {};
		const { incharge: level2Incharge = [], incharge_officers: level2Officers = [] } = level2 || {};

		if (!isTwoWayUpload) {
			return {
				incharge: level1Incharge,
				incharge_officers: level1Officers,
			};
		}

		return {
			incharge_officers: level1Officers?.concat(level2Officers),
			level1_incharge: level1Incharge,
			level2_incharge: level2Incharge,
			incharge: level1Incharge?.concat(level2Incharge),
		};
	}

	createInchargesListFormArray({
		checklistItem,
		twoWayUpload,
	}: {
		checklistItem: CheckListItem;
		twoWayUpload: boolean;
	}): FormArray {
		const levels: InchargeLevels[] = twoWayUpload
			? [
					{
						incharge: checklistItem.level1_incharge || [],
						incharge_officers: checklistItem.level1_incharge?.includes(IN_CHARGE.OFFICER)
							? checklistItem.incharge_officers?.map(({ _id }) => _id) || []
							: [],
					},
					{
						incharge: checklistItem.level2_incharge || [],
						incharge_officers: checklistItem.level2_incharge?.includes(IN_CHARGE.OFFICER)
							? checklistItem.incharge_officers?.map(({ _id }) => _id) || []
							: [],
					},
			  ]
			: checklistItem.incharge_levels || [];

		return new FormArray(
			levels.map(
				({ incharge, incharge_officers }) =>
					new FormGroup({
						incharge: new FormControl(incharge || [], Validators.required),
						incharge_officers: new FormControl(
							incharge_officers || [],
							incharge_officers && incharge_officers.length ? Validators.required : undefined,
						),
					}),
			),
		);
	}

	filterOutInchargeOptions({
		formArray,
		isTwoWayUpload,
		canConfirm,
		inChargesOptions,
		officersOptions,
		inchargeDropdown,
		inchargeOfficersDropdown,
	}: {
		formArray: FormArray;
		isTwoWayUpload: boolean;
		canConfirm: any[];
		inChargesOptions: Option[];
		officersOptions: Option[];
		inchargeDropdown: DynamicInput;
		inchargeOfficersDropdown: DynamicInput;
	}): { inchargeDropdownInputs: DynamicInput[]; inchargeOfficerInputs: (DynamicInput | undefined)[] } {
		const inchargeDropdownInputs: DynamicInput[] = [];
		const inchargeOfficerInputs: (DynamicInput | undefined)[] = [];
		const controls = formArray.controls;

		controls.forEach((control, i) => {
			const inchargeValues: string[] = control?.get('incharge')?.value || [];
			const officerValues: string[] = control?.get('incharge_officers')?.value || [];

			inchargeDropdownInputs[i] = this.getFilteredInchargeDropdownInput({
				index: i,
				controls,
				currentInchargeValues: inchargeValues,
				inChargesOptions,
				isTwoWayUpload,
				canConfirm,
				inchargeDropdown,
			});

			inchargeOfficerInputs[i] = this.getFilteredOfficerDropdownInput({
				index: i,
				controls,
				currentInchargeOfficersValues: officerValues,
				officersOptions,
				canConfirm,
				inchargeOfficersDropdown,
				currentInchargeValues: inchargeValues,
			});
		});

		return { inchargeDropdownInputs, inchargeOfficerInputs };
	}

	getFilteredInchargeDropdownInput({
		index,
		controls,
		currentInchargeValues,
		inChargesOptions,
		isTwoWayUpload,
		canConfirm,
		inchargeDropdown,
	}: {
		index: number;
		controls: AbstractControl[];
		currentInchargeValues: string[];
		inChargesOptions: Option[];
		isTwoWayUpload: boolean;
		canConfirm: { approvers: string[]; officer_approvers: string[] }[];
		inchargeDropdown: DynamicInput;
	}): DynamicInput {
		const previousIncharge: string[] = controls?.[index - 1]?.get('incharge')?.value || [];
		const nextIncharge: string[] = controls?.[index + 1]?.get('incharge')?.value || [];
		let valuesToFilter = previousIncharge
			.concat(nextIncharge)
			.filter(value => value !== IN_CHARGE.OFFICER || isTwoWayUpload);
		const isLastLevel = index === controls.length - 1;
		if (isLastLevel) {
			valuesToFilter = valuesToFilter.concat(
				canConfirm?.[0]?.approvers?.filter((value: string) => value !== IN_CHARGE.OFFICER) || [],
			);
		}

		const filteredInchargeOptions = inChargesOptions.filter(option => !valuesToFilter.includes(option._id));
		return {
			...inchargeDropdown,
			config: { ...inchargeDropdown.config, labelTranslationVariables: { index: index + 1 } },
			answer: currentInchargeValues,
			options: filteredInchargeOptions,
		};
	}

	getFilteredOfficerDropdownInput({
		index,
		controls,
		currentInchargeOfficersValues,
		officersOptions,
		canConfirm,
		inchargeOfficersDropdown,
		currentInchargeValues,
	}: {
		index: number;
		controls: AbstractControl[];
		currentInchargeOfficersValues: string[];
		officersOptions: Option[];
		canConfirm: { approvers: string[]; officer_approvers: string[] }[];
		inchargeOfficersDropdown: DynamicInput;
		currentInchargeValues: string[];
	}): DynamicInput | undefined {
		const hasOfficer = currentInchargeValues.includes(IN_CHARGE.OFFICER);
		if (!hasOfficer) {
			return undefined;
		}
		const previousInchargeOfficers: string[] = controls?.[index - 1]?.get('incharge_officers')?.value || [];
		const nextInchargeOfficers: string[] = controls?.[index + 1]?.get('incharge_officers')?.value || [];
		let officervaluesToFilter = previousInchargeOfficers.concat(nextInchargeOfficers);

		const islastLevel = index === controls.length - 1;
		if (islastLevel) {
			officervaluesToFilter = officervaluesToFilter.concat((canConfirm?.[0]?.officer_approvers as any) || []);
		}

		const filteredOfficersOptions = officersOptions.filter(option => !officervaluesToFilter.includes(option._id));
		return {
			...inchargeOfficersDropdown,
			answer: currentInchargeOfficersValues,
			config: { ...inchargeOfficersDropdown.config, labelTranslationVariables: { index: index + 1 } },
			options: filteredOfficersOptions,
		};
	}

	getRolesOptions(): Option[] {
		return Object.values(IN_CHARGE).map(inCharge => {
			return { _id: inCharge, option: this.translateService.instant(`settings.roles.${inCharge}`) };
		});
	}

	getChecklistItemVariables({
		jobApplicationId,
	}: {
		jobApplicationId: string;
	}): Observable<{ name: string; value: string }[]> {
		return this.http
			.get<{ name: string; value: string }[]>(
				apiPaths.admin.talentAcquisition.checklistVariables.replace('{application_id}', jobApplicationId),
			)
			.pipe(
				map(data => {
					return data.map(({ name, value }) => ({
						name: '${' + name + '}',
						value: value || '',
					}));
				}),
			);
	}
}
