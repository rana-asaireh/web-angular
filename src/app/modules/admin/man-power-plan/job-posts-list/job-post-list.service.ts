import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import {
	FinalApprovers,
	JobPost,
	JobPostAction,
	JobPostActionClickedEvent,
	JobPostGETModel,
	JobPostStatusApprover,
	JobPostsTitlesList,
} from '@shared/models/job-post.model';
import { JobPostHiringManager, JobPostLinkedInIntegration } from '@shared/models/job-post-item.model';
import { JobPost as JobPostItem, CloseJobPost } from '@shared/models/job-post-item.model';
import { Stage } from '@shared/models/stages.model';
import { STAGE_ORDER } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CopyJobPostModalComponent } from './job-actions/copy-job-post-modal/copy-job-post-modal.component';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { upperCase } from '@shared/utilities/string';
import { JobPostingServiceGetModel, ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { Approver } from '@shared/models/approver.model';
import { Approver as ApproverCheckListItem } from '@shared/models/stages.model';
import { Admin } from '@shared/models/admin.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { JobAction } from '@shared/models/job-post-item.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { AddRecruiterModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-item/add-recruiter-modal/add-recruiter-modal.component';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { FiltersSchema } from '@shared/models/filters-schema.model';

@Injectable({
	providedIn: 'root',
})
export class JobPostListService {
	cancelApprovalAction: JobPostAction = {
		key: JOB_POST_ITEM_ACTIONS.CANCEL_APPROVAL,
		label: 'man_power_plan.cancel_job',
		icon: 'ri-spam-3-line',
		confirmationLabel: 'man_power_plan.cancel_job_post_confirmation',
		permission: ADMIN_ROLES.JOB_POST_CANCEL_JOB_DURING_APPROVAL,
		roles: [],
	};
	currentUserLanguage = '';
	allJobPostActions: JobPostAction[] = [
		{
			key: JOB_POST_ITEM_ACTIONS.PIN,
			label: 'man_power_plan.pin_v1',
			roles: [],
			confirmationLabel: 'man_power_plan.pin_job_post_confirmation',
			icon: 'ri-pushpin-line',
			isReloadListOnSuccess: true,
			toastMessage: 'man_power_plan.job_pinned_successfully',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.UNPIN,
			label: 'man_power_plan.unpin_v1',
			roles: [],
			confirmationLabel: 'man_power_plan.unpin_job_post_confirmation',
			icon: 'ri-unpin-line',
			isReloadListOnSuccess: true,
			toastMessage: 'man_power_plan.job_unpinned_successfully',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.GENERATE_REPORT,
			label: 'man_power_plan.generate_report',
			roles: [FIXED_ROLES.business_partner.key],
			permission: [ADMIN_ROLES.JOB_POST_REPORT],
			confirmationLabel: 'man_power_plan.generate_report',
			icon: 'ri-file-list-line',
		},
		{ key: JOB_POST_ITEM_ACTIONS.CREATE_JOB, roles: [FIXED_ROLES.hiring_manager.key] },
		{
			key: JOB_POST_ITEM_ACTIONS.REQUEST_JOB,
			label: 'man_power_plan.request_job',
			roles: () => {
				return (
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
					this.currentUserService.getUserData().user.can_request_job
				);
			},
			permission: [ADMIN_ROLES.JOB_POST_REQUEST_JOB],
			confirmationLabel: 'man_power_plan.request_job_post_confirmation',
			icon: 'ri-send-plane-2-fill',
			isMainActionButton: true,
			rotateIcon: document.dir === 'rtl',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.RE_REQUEST_JOB,
			label: 'man_power_plan.request_again',
			roles: [FIXED_ROLES.hiring_manager.key],
			confirmationLabel: 'man_power_plan.re_request_job_post_confirmation',
			icon: 'ri-send-plane-2-fill',
			isMainActionButton: true,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY,
			label: 'man_power_plan.share_with_agency',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.share_with_agency',
			icon: 'ri-share-forward-fill',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER,
			label: 'man_power_plan.share',
			roles: [],
			permission: ADMIN_ROLES.JOB_POST_SHARE,
			confirmationLabel: 'man_power_plan.share',
			icon: 'ri-share-box-line',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.DETAILS,
			label: 'talent_acquisition.view_job_details',
			roles: [FIXED_ROLES.hiring_manager.key],
			icon: 'ri-briefcase-4-fill',
			permission: ADMIN_ROLES.JOB_POST_DETAILS,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT,
			label: 'man_power_plan.generate_accepted_applicants_report',
			roles: [FIXED_ROLES.super_admin.key],
			icon: 'ri-file-download-line',
			permission: ADMIN_ROLES.JOB_APPLICATION_EXPORT_APPLICANTS_REPORT,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS,
			label: 'man_power_plan.export_applications',
			roles: [FIXED_ROLES.recruiter.key],
			icon: 'ri-download-line	',
			permission: ADMIN_ROLES.JOB_APPLICATION_EXPORT,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.PUT_ON_HOLD,
			label: 'man_power_plan.put_on_hold',
			roles: [],
			confirmationLabel: 'man_power_plan.put_on_hold_job_post_confirmation',
			icon: 'ri-cloud-off-fill',
			permission: ADMIN_ROLES.JOB_POST_ON_HOLD,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.CANCEL_JOB,
			label: 'man_power_plan.cancel_job',
			roles: [],
			confirmationLabel: 'man_power_plan.cancel_job_post_confirmation',
			icon: 'ri-spam-3-line',
			permission: ADMIN_ROLES.JOB_POST_CANCEL,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.CLOSE_JOB,
			label: 'man_power_plan.close_job_v1',
			roles: [],
			confirmationLabel: 'man_power_plan.close_job_post_confirmation',
			icon: 'ri-close-line',
			permission: ADMIN_ROLES.JOB_POST_CLOSE,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB,
			label: 'man_power_plan.open_job_v1',
			roles: [],
			confirmationLabel: 'man_power_plan.open_job_post_confirmation',
			icon: 'ri-shut-down-line',
			permission: ADMIN_ROLES.JOB_POST_OPEN,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			label: 'man_power_plan.publish_job_v1',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.publish_job_post_confirmation',
			icon: 'ri-newspaper-line',
			isMainActionButton: true,
			permission: [ADMIN_ROLES.JOB_POST_PUBLISH],
		},
		{
			key: JOB_POST_ITEM_ACTIONS.COPY_JOB_POST,
			label: 'man_power_plan.copy_job',
			roles: [],
			confirmationLabel: 'man_power_plan.copy_job',
			icon: 'ri-file-copy-line',
			permission: ADMIN_ROLES.JOB_POST_COPY,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.CONVERT_JOB,
			label: 'man_power_plan.convert_suggested_job',
			roles: [FIXED_ROLES.recruiter.key],
			icon: 'ri-briefcase-2-fill',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.DELETE_JOB,
			label: 'settings.dropdown_values.delete',
			confirmationLabel: 'man_power_plan.re_request_job_post_confirmation',
			icon: 'ri-delete-bin-line',
			color: 'text-danger',
			type: 'btn-outline-danger',
			roles: [FIXED_ROLES.recruiter.key],
			permission: ADMIN_ROLES.JOB_POST_DELETE,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.MODIFY_JOB,
			label: 'man_power_plan.edit',
			icon: 'ri-pencil-fill',
			color: 'text-dark',
			type: 'btn-outline-dark',
			roles: [FIXED_ROLES.recruiter.key],
			permission: ADMIN_ROLES.JOB_POST_UPDATE,
		},

		this.cancelApprovalAction,
	];

	receivedJobActionsArr = [
		{
			key: JOB_POST_ITEM_ACTIONS.REJECT_JOB,
			label: 'man_power_plan.reject_job',
			labelAll: 'man_power_plan.reject_selected_jobs',
			confirmationLabel: 'man_power_plan.reject_job_post_confirmation',
			roles: [FIXED_ROLES.recruiter.key],
			icon: 'ri-close-circle-fill',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.APPROVE_JOB,
			label: 'man_power_plan.approve_job',
			labelAll: 'man_power_plan.approve_selected_jobs',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.approve_job_post_confirmation',
			icon: 'ri-check-double-line',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			label: 'man_power_plan.publish_job_v1',
			labelAll: 'man_power_plan.publish_selected_jobs',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.publish_job_post_confirmation',
			icon: 'ri-newspaper-line',
			isMainActionButton: true,
		},
		{
			key: JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS,
			label: 'talent_acquisition.view_job_details',
			roles: [FIXED_ROLES.hiring_manager.key || FIXED_ROLES.recruiter.key],
			icon: 'ri-briefcase-4-fill',
		},
	];

	budgetVacancyApprovalActions = [
		{
			key: JOB_POST_ITEM_ACTIONS.REJECT_VACANCY,
			label: 'man_power_plan.reject_vacancy',
			roles: [],
			confirmationLabel: 'man_power_plan.reject_vacancy_confirmation',
			icon: 'ri-close-line',
			isReloadListOnSuccess: true,
			toastMessage: 'man_power_plan.vacancy_rejected_successfully',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.APPROVE_VACANCY,
			label: 'man_power_plan.approve_vacancy',
			roles: [],
			confirmationLabel: 'man_power_plan.approve_vacancy_confirmation',
			icon: 'ri-check-double-line',
			isReloadListOnSuccess: true,
			toastMessage: 'man_power_plan.vacancy_approved_successfully',
		},
	];
	currentUserId = '';

	jobPostActions = {
		editJob: (event: JobPostActionClickedEvent) => this.openJobPostSubmit(event),
		openModal: (event: JobPostActionClickedEvent) => this.openJobDetails(event),
		deleteJob: (event: JobPostActionClickedEvent) => this.deleteJobPostItem(event),
	};

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private router: Router,
		private localStorageService: LocalStorageService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private toastService: ToastService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {
		this.currentUserId = this.currentUserService.getUserId();
		this.currentUserLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	createWithBasicDetails(data: JobPost): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithBasicDetails}`, data);
	}

	createWithFullDetails(data: JobPost): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithFullDetails}`, data);
	}

	update(id: string, data: JobPost): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobPosting.update.replace('{job_post_id}', id)}`, data);
	}

	updateBasicDetails(id: string, data: JobPost): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobPosting.updateBasicDetails.replace('{job_post_id}', id)}`, data);
	}

	assignRecruiter({ jobPostId, recruiters }: { jobPostId: string; recruiters: string[] }): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.jobPosting.assignRecruiter.replace('{job_post_id}', jobPostId)}`,
			recruiters,
		);
	}

	bulkAssignRecruiter(data: any): Observable<any> {
		return this.http.post(apiPaths.admin.jobPosting.bulkAssignRecruiter, data);
	}

	getOrgStructuresRecruiters(data: string[]): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.getOrgStructuresRecruiters}`, data);
	}

	getStatuses(): Observable<DropdownListItem[]> {
		return this.http.get<DropdownListItem[]>(apiPaths.admin.jobPosting.getStatuses).pipe(
			map(data => {
				if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
					data.forEach(item => {
						if (item.translations) {
							item.name = item.translations[upperCase(this.currentUserService.getCurrentLanguage())].name;
						}
					});
				}
				return data;
			}),
		);
	}
	get receivedJobActions(): any[] {
		return this.receivedJobActionsArr;
	}

	getJobPosts(options: any): Observable<any> {
		let params = new HttpParams();
		params = params.append('page', options?.page || '1');
		if (options.params) {
			for (const param of options.params) {
				params = params.append(param.name, param.value);
			}
		}
		return this.http.get(`${apiPaths.admin.jobPosting.getAll}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getJobPostById(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', id)}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	performAction(
		id: string,
		action: string,
		bodyInfo?: { expiry_date?: string; reason?: string; approverId?: string; comment?: string },
		params?: { send_email?: boolean; move_to_unsuccessful_stage?: boolean; notify_hiring_managers?: boolean },
	): Observable<any> {
		let body = {};
		if (bodyInfo) {
			body = bodyInfo;
		}
		return this.http
			.put(
				`${apiPaths.admin.jobPosting.action.replace('{id}', id).replace('{action}', action)}`,
				body,
				params ? { params } : {},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	closeJobPost({
		job_post_id,
		close_job_params,
		move_to_unsuccessful = true,
	}: CloseJobPost): Observable<JobPostGETModel> {
		const finalParams = {
			...close_job_params,
			move_to_unsuccessful_stage: move_to_unsuccessful,
		};

		return this.performAction(job_post_id, JOB_POST_ITEM_ACTIONS.CLOSE_JOB, undefined, finalParams);
	}

	performBulkAction(action: string, body: { ids: string[]; lang?: string; reason?: string }): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobPosting.bulkAction.replace('{action}', action)}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAllPendingJobs(body: {
		ids: string[];
		lang?: string;
		reason?: string;
		fetch_only: boolean;
		org_structure?: string;
	}): Observable<any> {
		return this.http.put(apiPaths.admin.jobPosting.getAllPendingJobs, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAdminById(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.getAdminById.replace('{id}', id)}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteJobPost(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.delete.replace('{job_post_id}', id)}`;
		return this.http.delete(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getActionsBasedOnRole(): any[] {
		if (this.currentUserService.isSuperAdmin() || this.currentUserService.isSiteEmployer()) {
			return this.allJobPostActions;
		}
		const roles = this.currentUserService.getUserRoles();
		return this.allJobPostActions.filter(action => {
			let hasPermission = false;
			let hasRole = false;
			if (action.permission) {
				if (Array.isArray(action.permission)) {
					hasPermission = action.permission.some(permission => {
						return this.currentUserService.hasPermission(permission);
					});
				} else {
					hasPermission = this.currentUserService.hasPermission(action.permission);
				}
			}
			if (typeof action.roles === 'function') {
				hasRole = !!action.roles();
			} else {
				hasRole = roles.some(role => {
					return (action.roles as string[]).indexOf(role) > -1;
				});
			}
			return hasPermission || hasRole;
		});
	}

	filterActionsBasedOnJobPostStatus(
		status: string,
		jobPost?: JobPostItem,
		websiteSettings?: WebsiteSettings,
	): JobPostAction[] {
		const actionsBasedOnRole = this.getActionsBasedOnRole();
		if (status === JOB_STATUS.REQUESTED_PENDING) {
			// cancel, put on hold, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS
				);
			});
		} else if (status === JOB_STATUS.REQUESTED_APPROVED) {
			// publish, cancel, put on hold, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS
				);
			});
		} else if (status === JOB_STATUS.REQUESTED_REJECTED) {
			// details, cancel, put on hold, request again
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.RE_REQUEST_JOB
				);
			});
		} else if (status === JOB_STATUS.REQUESTED_ON_HOLD) {
			// request, cancel, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT
				);
			});
		} else if (status === JOB_STATUS.REQUESTED_CANCELLED) {
			// details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.RE_REQUEST_JOB
				);
			});
		} else if (status === JOB_STATUS.PUBLISHED_ACTIVE) {
			// close, cancel, put on hold, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.CLOSE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.PUT_ON_HOLD ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY ||
					action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST ||
					action.key === JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER ||
					action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT ||
					(jobPost?.is_pinned
						? action.key === JOB_POST_ITEM_ACTIONS.UNPIN
						: action.key === JOB_POST_ITEM_ACTIONS.PIN)
				);
			});
		} else if (status === JOB_STATUS.PUBLISHED_EXPIRED || status === JOB_STATUS.PUBLISHED_CLOSED) {
			// close, cancel, open, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST ||
					action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT
				);
			});
		} else if (status === JOB_STATUS.PUBLISHED_ON_HOLD) {
			// cancel, open, details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST ||
					action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT
				);
			});
		} else if (status === JOB_STATUS.PUBLISHED_CANCELLED) {
			// details
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.DETAILS ||
					action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST ||
					action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT ||
					action.key === JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT
				);
			});
		} else if (status === JOB_STATUS.SUGGESTED_JOB) {
			return actionsBasedOnRole.filter(action => {
				return (
					action.key === JOB_POST_ITEM_ACTIONS.CONVERT_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
					action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB
				);
			});
		} else {
			const currentUserId = this.currentUserService.getUserData().user?._id;
			if (
				(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_REQUEST_JOB) ||
					this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					jobPost?.basic_details?.hiring_managers?.some((hiringManager: JobPostHiringManager) =>
						hiringManager?.admins?.some(({ _id }: Admin) => _id === currentUserId),
					)) &&
				(!websiteSettings?.job_vacancy_approver_cycle_enabled ||
					jobPost?.latest_status?.status?.name === JOB_STATUS.VACANCY_REQUESTED_APPROVED)
			) {
				// request
				return actionsBasedOnRole.filter(action => {
					return (
						action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB ||
						action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB ||
						action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB
					);
				});
			}

			return [];
		}
	}

	getReceivedJobActions(jobPost: JobPostGETModel | JobPostItem): any[] {
		const superAdmin = this.currentUserService.isSuperAdmin();
		const isSiteEmployer = this.currentUserService.isSiteEmployer();
		const jobPostApproved = this.isJobPostApproved(jobPost);
		const isJobPostOnHeld = this.isJobPostOnHold(jobPost);
		const jobPostRejected = this.isJobPostRejected(jobPost);
		const isJobPostInRequisition = this.isJobPostInRequisition(jobPost);
		const superAdminTookAction = this.isLatestStatusBySuperAdmin(jobPost) && (jobPostApproved || jobPostRejected);
		const currentUserActionTurn =
			superAdmin ||
			isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_APPROVE) ||
			this.isCurrentUserActionTurn(jobPost);
		const canCancelApproval = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_POST_CANCEL_JOB_DURING_APPROVAL,
		);
		const allowedActions: JobPostAction[] = [];
		if (canCancelApproval && isJobPostInRequisition) {
			allowedActions.push(this.cancelApprovalAction);
		}
		// here we need to check if the current user is approver on job post else we should not show him approve/reject actions
		if (
			!superAdminTookAction &&
			!jobPostRejected &&
			!jobPostApproved &&
			currentUserActionTurn &&
			(superAdmin ||
				isSiteEmployer ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_APPROVE) ||
				this.currentApproverExistsIn(jobPost.basic_details.approvers) ||
				this.currentApproverExistsIn(jobPost.basic_details?.final_approvers || []))
		) {
			const approvalActions = [JOB_POST_ITEM_ACTIONS.APPROVE_JOB, JOB_POST_ITEM_ACTIONS.REJECT_JOB];

			allowedActions.push(
				...this.receivedJobActionsArr.filter(action => {
					return (
						(!isJobPostOnHeld && approvalActions.some(key => action.key.includes(key))) ||
						[JOB_POST_ITEM_ACTIONS.DETAILS].includes(action.key)
					);
				}),
			);
		}
		// here we need to check if the current user is recruiter so we show him publish action if job post was approved
		else if (
			jobPostApproved &&
			(this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				jobPost.basic_details.recruiters.some(recruiter => {
					return recruiter._id === this.currentUserService.getUserData().user._id;
				}) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_RECRUITER_CAN_SEE_ALL_JOBS) ||
				(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
					!jobPost.basic_details.recruiters.length) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_PUBLISH))
		) {
			allowedActions.push(
				...this.receivedJobActionsArr.filter(action => {
					return [JOB_POST_ITEM_ACTIONS.PUBLISH_JOB].includes(action.key);
				}),
			);
		}
		return allowedActions;
	}

	getBudgetVacancyApprovalActions(jobPost: JobPostGETModel): JobPostAction[] {
		const jobActionKeys = [JOB_POST_ITEM_ACTIONS.MODIFY_JOB, JOB_POST_ITEM_ACTIONS.DELETE_JOB];
		const defaultActions = this.getActionsBasedOnRole().filter(({ key }) => jobActionKeys.includes(key));
		const canCancelApproval = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_POST_CANCEL_JOB_DURING_APPROVAL,
		);
		const isJobPostInRequisition = this.isJobPostInRequisition(jobPost);

		if (canCancelApproval && isJobPostInRequisition) {
			defaultActions.push(this.cancelApprovalAction);
		}

		const latestStatusName = jobPost.latest_status.status.name;
		if (latestStatusName === JOB_STATUS.VACANCY_REQUESTED_APPROVED) {
			return [...defaultActions, ...this.getActionsByKeys({ keys: [JOB_POST_ITEM_ACTIONS.REQUEST_JOB] })];
		}

		if (latestStatusName !== JOB_STATUS.VACANCY_REQUESTED_PENDING) {
			return defaultActions;
		}

		const superAdmin = this.currentUserService.isSuperAdmin();
		const isSiteEmployer = this.currentUserService.isSiteEmployer();
		const currentApprover = jobPost.job_vacancy_approvers?.find(
			({ status }) => !status || status?.status?.name === JOB_STATUS.VACANCY_REQUESTED_PENDING,
		);
		const isCurrentUserTurn = this.isUserCurrentApprover({
			approvers: currentApprover?.admins || [],
			currentUserId: this.currentUserId,
		});

		const canPerformAction = isCurrentUserTurn || superAdmin || isSiteEmployer;
		if (canPerformAction) {
			return [...defaultActions, ...this.budgetVacancyApprovalActions];
		}

		return defaultActions;
	}

	isUserCurrentApprover({ approvers, currentUserId }: { approvers: Admin[]; currentUserId: string }): boolean {
		return !!approvers?.some(({ _id }) => _id === currentUserId);
	}

	isUserCurrentApproverHasCanConfirm({
		approvers,
		currentUserId,
	}: {
		approvers?: ApproverCheckListItem[];
		currentUserId: string;
	}): boolean {
		return !!approvers?.some(({ action_by }) => action_by?._id === currentUserId);
	}

	getActionsByKeys({ keys }: { keys: string[] }): JobPostAction[] {
		return this.allJobPostActions.filter(({ key }) => keys.includes(key));
	}

	currentApproverExistsIn(approvers: Approver[] | FinalApprovers[]): boolean {
		return approvers.some(approver =>
			this.isUserCurrentApprover({ approvers: approver.admins, currentUserId: this.currentUserId }),
		);
	}

	getJobLatestStatus(jobPost: JobPostGETModel | JobPostItem): any {
		return jobPost.status_history.slice(-1).pop();
	}

	isCurrentUserActionTurn(jobPost: JobPostGETModel | JobPostItem): boolean {
		return jobPost?.current_approvers?.some(({ _id }) => this.currentUserId === _id);
	}

	isJobPostApproved(jobPost: JobPostGETModel | JobPostItem): boolean {
		const latestStatus = this.getJobLatestStatus(jobPost);
		return latestStatus?.status?.name === JOB_STATUS.REQUESTED_APPROVED;
	}
	isJobPostOnHold(jobPost: JobPostGETModel | JobPostItem): boolean {
		const latestStatus = this.getJobLatestStatus(jobPost);
		return latestStatus?.status?.name === JOB_STATUS.PUBLISHED_ON_HOLD;
	}

	isJobPostRejected(jobPost: JobPostGETModel | JobPostItem): boolean {
		const latestStatus = this.getJobLatestStatus(jobPost);
		return latestStatus?.status?.name === JOB_STATUS.REQUESTED_REJECTED;
	}

	isJobPostInRequisition(jobPost: JobPostGETModel | JobPostItem): boolean {
		const latestStatus = this.getJobLatestStatus(jobPost);

		return [
			JOB_STATUS.REQUESTED_REJECTED,
			JOB_STATUS.REQUESTED_APPROVED,
			JOB_STATUS.REQUESTED_ON_HOLD,
			JOB_STATUS.REQUESTED_PENDING,
		].includes(latestStatus?.status?.name);
	}

	isLatestStatusBySuperAdmin(jobPost: JobPostGETModel | JobPostItem): boolean {
		const latestStatus = this.getJobLatestStatus(jobPost);
		return latestStatus?.by?.roles?.some((role: { name: string }) => role.name === FIXED_ROLES.super_admin.name);
	}

	inviteNominatedCandidate(jobPostId: string, email: string): Observable<any> {
		return this.http
			.put(apiPaths.admin.jobPosting.inviteNominatedCandidate.replace('{id}', jobPostId), { email })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getBulkJobPostTemplate(params: {}): Observable<any> {
		return this.http.get(apiPaths.admin.jobPosting.getBulkJobPostsTemplate, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	copyJobPostAction(id = ''): void {
		const copyJobPost = this.modalService.open(CopyJobPostModalComponent, { centered: true });
		copyJobPost.result.then(
			(data: any) => {
				this.navigateToCopyJobPost(id, data);
			},
			() => {},
		);
	}

	navigateToCopyJobPost(id = '', params = {}): void {
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${id}`], {
			queryParams: params,
		});
	}

	uploadBulkJobPosts(posts: any, statusOnImport = ''): Observable<any> {
		return this.http.patch(apiPaths.admin.jobPosting.uploadBulkJobPosts, posts, {
			params: new HttpParams().append('status_on_import', statusOnImport),
		});
	}

	getJobPostingProviders(): Observable<JobPostingServiceGetModel[]> {
		return this.http.get(apiPaths.admin.jobPosting.getJobPostingProviders).pipe(
			map((data: any) => {
				data.forEach((provider: JobPostingServiceGetModel) => {
					provider.service_name = this.getFieldTranslation.transform(provider);
				});
				return data as JobPostingServiceGetModel[];
			}),
		);
	}

	shareWithJobPostingProviders(payload: ShareJobRequestModel[]): Observable<ShareJobRequestModel[]> {
		return this.http.post(apiPaths.admin.jobPosting.shareWithJobPostingProviders, payload).pipe(
			map((data: any) => {
				return data as ShareJobRequestModel[];
			}),
		);
	}

	shareJobViaEmail(data: { email: string; jobId: string }): Observable<any> {
		return this.http.post(apiPaths.admin.jobPosting.shareWithJobSeekerViaEmail, {
			email: data.email,
			jobId: data.jobId,
		});
	}

	reShareWithJobPostingProviders(payload: ShareJobRequestModel[]): Observable<ShareJobRequestModel[]> {
		return this.http.put(apiPaths.admin.jobPosting.reShareWithJobPostingProviders, payload).pipe(
			map((data: any) => {
				return data as ShareJobRequestModel[];
			}),
		);
	}

	exportDashboardJobs(params: string): Observable<object> {
		return this.http.get(`${apiPaths.admin.jobPosting.exportDashboardJobs}?${params}`);
	}

	generateAcceptedApplicantsReport({ id }: { id: string }): Observable<object> {
		return this.http.get(apiPaths.admin.jobPosting.generateAcceptedApplicantsReportFile.replace('{id}', id));
	}
	generateJobReport(id: string): Observable<any> {
		return this.http.get(apiPaths.admin.jobPosting.jobReport.replace('{id}', id));
	}
	canShareJob(actions: JobAction[]): JobAction[] {
		return actions.filter(action => action.key !== JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER);
	}

	exportApplications(params: any): Observable<{ file_key: string }> {
		return this.http.get<{ file_key: string }>(apiPaths.admin.jobPosting.exportApplications, { params });
	}

	getOfferJobTitles(params: { [key in string]: string | number | boolean }): Observable<JobPostsTitlesList> {
		return this.http.get<JobPostsTitlesList>(apiPaths.admin.jobPosting.getOfferJobTitles, { params });
	}

	getProfileJobTitles(params: { [key in string]: string | number | boolean }): Observable<JobPostsTitlesList> {
		return this.http.get<JobPostsTitlesList>(apiPaths.admin.jobPosting.getProfileJobTitles, { params });
	}

	getJobMainActionButton(status: string, jobPost: JobPostItem, websiteSettings: WebsiteSettings): JobPostAction[] {
		return this.filterActionsBasedOnJobPostStatus(status, jobPost, websiteSettings).filter(
			action => action.isMainActionButton,
		);
	}

	getInterviewJobTitles(params: any): Observable<{ title: string; _id: string }[]> {
		delete params?.page;
		return this.http.get<{ title: string; _id: string }[]>(apiPaths.admin.jobPosting.getInterviewsJobTitle, {
			params,
		});
	}

	initializeRecruiterDropdown({
		isBulkApprove,
		isRecruitersDropdownRequired,
	}: {
		isBulkApprove: boolean;
		isRecruitersDropdownRequired: boolean;
	}): InputBase<string> {
		return new Dropdown({
			key: 'recruiters',
			label: 'man_power_plan.recruiters_v2',
			value: '',
			placeholder: 'man_power_plan.recruiters_v2',
			options: [],
			config: {
				hideTopLabel: isBulkApprove,
				multiple: true,
				isSearchable: true,
				currentOption: [],
			},
			validation: { required: isRecruitersDropdownRequired },
		});
	}

	canSeeApplications({ showApplicationsByHiringManager }: { showApplicationsByHiringManager: boolean }): boolean {
		return (
			(showApplicationsByHiringManager && this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key)) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST)
		);
	}

	showJobDetailsButtonClicked({
		jobPostId,
		canShowFullJobDetails,
	}: {
		jobPostId: string;
		canShowFullJobDetails?: boolean;
	}): void {
		canShowFullJobDetails && this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
			? this.openJobPostSubmitForm({ jobPostId })
			: this.ShowJobDetails({ jobPostId });
	}

	ShowJobDetails({ jobPostId }: { jobPostId: string }): void {
		this.setPathToLocalStorage();
		this.router.navigate([`admin/man-power-plan/details`, { jobPostId }]);
	}

	setPathToLocalStorage(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
	}

	openJobPostSubmitForm({ jobPostId }: { jobPostId: string }): void {
		this.setPathToLocalStorage();
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${jobPostId}`]);
	}

	getVacancyApprovers({ orgStructureUnits }: { orgStructureUnits: string[] }): Observable<FinalApprovers[]> {
		return this.http.get<FinalApprovers[]>(apiPaths.admin.jobPosting.getVacancyApprovers, {
			params: {
				org_structure_units: orgStructureUnits,
			},
		});
	}

	deleteJobPostItem({ jobPostId }: { jobPostId: string }): Observable<void> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(ModalComponent, { centered: true });
			modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
			modalReference.componentInstance.body = this.translateService.instant(
				'man_power_plan.delete_job_post_confirmation_body',
			);
			modalReference.result.then(
				() => {
					this.deleteJobPost(jobPostId).subscribe(() => {
						this.toastService.show(this.translateService.instant('man_power_plan.deleted_successfully'), {
							classname: 'bg-success text-light',
						});
						subscribe.next();
					});
				},
				() => {
					subscribe.error();
				},
			);
		});
	}

	openJobDetails({ jobPostId }: { jobPostId: string }): void {
		this.router.navigateByUrl(`admin/man-power-plan/details;jobPostId=${jobPostId}`);
	}

	openJobPostSubmit({ jobPostId, requestJob }: { jobPostId: string; requestJob?: boolean }): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', jobPostId], {
			queryParams: { requestJob: String(!!requestJob) },
		});
	}

	jobPostActionClicked({
		action,
		jobPost,
		requestJob,
	}: {
		action: string;
		jobPost?: JobPostItem;
		requestJob?: boolean;
	}): void | Observable<void> {
		if (jobPost) {
			return this.jobPostActions[action]({ jobPostId: jobPost._id, requestJob });
		}
	}

	generateJobPostApprovers({ jobPost }: { jobPost: JobPostItem | JobPostGETModel }): JobPostStatusApprover[] {
		const latestStatusName = jobPost?.latest_status?.status?.name;
		const isVacancyApprovers = [
			JOB_STATUS.VACANCY_REQUESTED_PENDING,
			JOB_STATUS.VACANCY_REQUESTED_APPROVED,
			JOB_STATUS.VACANCY_REQUESTED_REJECTED,
		].includes(latestStatusName);

		if (isVacancyApprovers) {
			return this.mapApproversToStatusApprovers(jobPost.job_vacancy_approvers || []);
		} else {
			return [
				...this.mapApproversToStatusApprovers(jobPost?.basic_details?.approvers || []),
				...this.mapApproversToStatusApprovers(jobPost?.basic_details?.final_approvers || []),
			];
		}
	}

	mapApproversToStatusApprovers(approvers: FinalApprovers[] | Approver[]): JobPostStatusApprover[] {
		return approvers.map(approver => {
			return {
				status: this.getJobApproverStatus(approver),
			};
		});
	}

	getJobApproverStatus(approver: Approver | FinalApprovers): string {
		if (!approver.status) {
			return '';
		}
		const status = approver.status.status.name;
		if ([JOB_STATUS.REQUESTED_APPROVED, JOB_STATUS.VACANCY_REQUESTED_APPROVED].includes(status)) {
			return 'approved';
		} else if ([JOB_STATUS.VACANCY_REQUESTED_REJECTED, JOB_STATUS.REQUESTED_REJECTED].includes(status)) {
			return 'rejected';
		}
		return '';
	}

	initRoles({ websiteSettings }: { websiteSettings: WebsiteSettings }): { [key: string]: boolean } {
		const isSuperAdmin = this.currentUserService.isSuperAdmin();
		const isSiteManager = this.currentUserService.isSiteManager();
		const canCreate =
			websiteSettings?.add_job &&
			(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CREATE) ||
				this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
				isSuperAdmin ||
				isSiteManager);
		const canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			isSuperAdmin ||
			isSiteManager;

		const canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			isSuperAdmin ||
			isSiteManager;

		const canSuggest =
			websiteSettings.hiring_manager_suggesting_job &&
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) || isSuperAdmin || isSiteManager);

		const canSeeVacancyDropDown =
			websiteSettings.hiring_manager_suggesting_job &&
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);

		return { canCreate, canUpdate, canDelete, canSuggest, canSeeVacancyDropDown };
	}

	createJobCheckbox({ _id, jobSelected }: { _id: string; jobSelected: boolean }): Checkbox {
		return new Checkbox({
			key: `${_id}`,
			label: '',
			value: jobSelected,
			config: {
				hideTopLabel: true,
			},
		});
	}

	createPendingJobsCheckboxes({
		jobPostListDocs,
		pendingJobsCheckboxes,
		form,
		inputsGenerator,
	}: {
		jobPostListDocs: JobPostItem[] | undefined;
		pendingJobsCheckboxes: { [key: string]: Checkbox };
		form: FormGroup;
		inputsGenerator: InputsGeneratorService;
	}): void {
		jobPostListDocs?.forEach(job => {
			const jobId = job._id;
			if (job?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
				if (!pendingJobsCheckboxes[jobId]) {
					pendingJobsCheckboxes[jobId] = this.createJobCheckbox({
						_id: job._id,
						jobSelected: job.jobSelected ?? false,
					});
					form.addControl(jobId, inputsGenerator.generateFormControl(pendingJobsCheckboxes[jobId]));
				}
				form.get(jobId)?.setValue(false);
			}
		});
	}

	setAllSelectedPendingJobs({
		jobPostListDocs,
		form,
		isSelected,
	}: {
		jobPostListDocs: JobPostItem[] | undefined;
		form: FormGroup;
		isSelected: boolean;
	}): void {
		jobPostListDocs
			?.filter(job => job?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING)
			.map(({ _id, ...job }) => {
				form.get(_id)?.setValue(isSelected);
				job.jobSelected = isSelected;
			});
	}

	getSelectedJobs({
		selectedJobsIds,
		jobPostList,
	}: {
		selectedJobsIds: string[];
		jobPostList: JobPostItem[];
	}): JobPostItem[] {
		const selectedJobs: JobPostItem[] = [];
		selectedJobsIds.forEach(jobId => {
			const job = jobPostList.find(({ _id }) => _id === jobId);
			if (job) {
				selectedJobs.push(job);
			}
		});
		return selectedJobs;
	}

	openJobRequestionAssignRecruiterApprovalModal({
		orgStructureId,
		jobPostId,
	}: {
		orgStructureId: string;
		jobPostId: string;
	}): Observable<{ isSubmitted: boolean }> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(AddRecruiterModalComponent);
			modalReference.componentInstance.orgStructureId = orgStructureId;
			modalReference.componentInstance.jobPostId = jobPostId;
			modalReference.result
				.then(
					() => {
						subscribe.next({ isSubmitted: true });
					},
					() => {
						subscribe.next({ isSubmitted: false });
					},
				)
				.catch(() => {
					subscribe.next({ isSubmitted: false });
				});
		});
	}

	openJobRequestionDefaultApprovalModal({ modalTitle }: { modalTitle: string }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.submitLabel = 'others.accept';
		modalReference.componentInstance.header = this.translateService.instant(modalTitle);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.approve_job_confirmation_msg',
		);

		return modalReference;
	}

	actionViaLinkedIn({
		jobPostId,
		payload,
	}: {
		jobPostId: string;
		payload: JobPostLinkedInIntegration;
	}): Observable<{}> {
		return this.http.put<{}>(
			apiPaths.admin.jobPosting.actionViaLinkedInProvider.replace('{id}', jobPostId),
			payload,
		);
	}

	getSuccessfulStageInfo({
		jobDetails,
	}: {
		jobDetails: JobPost | JobPostGETModel | JobPostItem;
	}): { currentSuccessfulCount: number; totalVacancies: number } {
		const { basic_details: { number_of_vacancies: totalVacancies = 0 } = {}, stages_clone = [] } = jobDetails || {};
		const successfulStage = (stages_clone as Stage[]).find(({ order }) => order === STAGE_ORDER.SUCCESSFUL);
		const currentSuccessfulCount = successfulStage?.applications_count || 0;

		return { currentSuccessfulCount, totalVacancies };
	}

	getCurrentSuccessfulCount({
		jobDetails,
		nextStage,
		candidatesToMove = 1,
	}: {
		jobDetails: JobPost | JobPostGETModel;
		nextStage: Stage;
		candidatesToMove?: number;
	}): boolean {
		if (nextStage.order !== STAGE_ORDER.SUCCESSFUL) {
			return false;
		}

		const { currentSuccessfulCount, totalVacancies } = this.getSuccessfulStageInfo({ jobDetails });

		return currentSuccessfulCount + candidatesToMove === totalVacancies;
	}

	getVacancyFulfillmentInfo({
		jobDetails,
	}: {
		jobDetails: JobPost | JobPostItem;
	}): { currentSuccessfulCount: number; totalVacancies: number } {
		return this.getSuccessfulStageInfo({ jobDetails });
	}

	setJobPostDefaultParams({
		schema,
		params,
	}: {
		schema: FiltersSchema[];
		params: Record<string, string | boolean | string[]>;
	}) {
		const jobPostInput = schema[0]?.filter_inputs?.find(input => input.key === 'job_post');
		if (jobPostInput?.schemaConfig) {
			jobPostInput.schemaConfig.defaultParams = { ...params };
		}
	}
}
