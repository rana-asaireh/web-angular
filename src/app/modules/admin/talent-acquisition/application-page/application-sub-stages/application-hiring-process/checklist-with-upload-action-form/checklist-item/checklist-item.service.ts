import { InputBase } from '@shared/components/form-inputs/input-base';
import { ActionCategory, Approver, CheckListItem, InchargeLevels, Stage } from '@shared/models/stages.model';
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
import { JobPostListService } from '@modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Params } from '@angular/router';
import { CHECKLIST_INCHARGE_STATUS, CHECKLIST_STATUS_CODE } from '@shared/constants/stages';

@Injectable({
	providedIn: 'root',
})
export class ChecklistItemService {
	userId = '';
	isFilterByOrganizationStructureEnabled = false;

	constructor(
		private currentUserService: CurrentUserService,
		private usersService: UsersService,
		private translateService: TranslateService,
		private http: HttpClient,
		private modalService: NgbModal,
		private jobPostListService: JobPostListService,
		private inputsGeneratorService: InputsGeneratorService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.userId = this.currentUserService.getUserData().user._id;
		this.isFilterByOrganizationStructureEnabled = this.websiteSettingsService?.getWebsiteSettings()?.filter_by_org;
	}

	getItemInput(item: CheckListItem): InputBase {
		if (item.document) {
			return new FileUpload({
				key: 'file',
				label: 'upload',
				validation: { required: false },
				config: {
					accept: item.accepted_upload_types?.join(',') || '*',
					extensions: this.inputsGeneratorService.generateFileExtensions({
						acceptTypes: item.accepted_upload_types,
					}),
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

	checkIfUserInOrganizationStructureAssignedToJobPost({
		jobPost,
	}: { jobPost?: JobPostGETModel | null } = {}): boolean {
		if (!this.isFilterByOrganizationStructureEnabled) {
			return true;
		}
		const userOrgStructures = this.currentUserService?.getUserData()?.user?.admin_org_structures as any;
		const jobOrgstructure = jobPost?.basic_details?.org_structure?._id || '';
		const isUserInOrganizationStructureAssignedToJobPost = userOrgStructures?.includes(jobOrgstructure);
		return isUserInOrganizationStructureAssignedToJobPost;
	}

	canRecruiterViewChecklistItem({ jobPost }: { jobPost?: JobPostGETModel | null } = {}): boolean {
		const isRecruiter = this.currentUserService?.hasFixedRole(FIXED_ROLES.recruiter.key);
		if (!jobPost) {
			return isRecruiter;
		}
		const currentUserId = this.currentUserService?.getUserData()?.user?._id;
		const hasJobPostRecruiters = !!jobPost?.basic_details?.recruiters?.length;
		const isCurrentUserRecruiterInJobPost = jobPost?.basic_details?.recruiters?.some(
			({ _id }) => _id === currentUserId,
		);
		const isRecruiterInOrgStructureAssignedToJobPost =
			!hasJobPostRecruiters &&
			this.checkIfUserInOrganizationStructureAssignedToJobPost({
				jobPost,
			});
		return !!(isRecruiter && (isCurrentUserRecruiterInJobPost || isRecruiterInOrgStructureAssignedToJobPost));
	}

	canHiringManagerViewChecklistItem({ jobPost }: { jobPost?: JobPostGETModel | null } = {}): boolean {
		const isHiringManager = this.currentUserService?.hasFixedRole(FIXED_ROLES.hiring_manager.key);
		if (!jobPost) {
			return isHiringManager;
		}
		const currentUserId = this.currentUserService?.getUserData()?.user?._id;
		const hasJobPostHiringManagers = !!jobPost?.basic_details?.hiring_managers?.length;
		const isHiringManagerInJobPost = jobPost?.basic_details?.hiring_managers?.some(({ admins }) =>
			admins?.some(admin => admin?._id === currentUserId),
		);
		const isHiringManagerInOrgStructureAssignedToJobPost =
			!hasJobPostHiringManagers &&
			this.checkIfUserInOrganizationStructureAssignedToJobPost({
				jobPost,
			});
		return !!(isHiringManager && (isHiringManagerInJobPost || isHiringManagerInOrgStructureAssignedToJobPost));
	}

	filterStageCategories({
		stage,
		jobPost,
		application,
	}: {
		stage: Stage;
		jobPost?: JobPostGETModel;
		application?: Applicant;
	}): ActionCategory[] {
		return (
			stage?.categories
				?.map(category => {
					return {
						...category,
						check_list: category?.check_list?.filter(checklistItem =>
							this.isChecklistItemMatchedWithCandidateAndJobPost({
								checklistItem,
								jobPost,
								application,
							}),
						),
					};
				})
				?.filter(category => category.check_list && category.check_list.length > 0) || []
		);
	}

	isChecklistItemMatchedWithCandidateAndJobPost({
		checklistItem,
		jobPost,
		application,
	}: {
		checklistItem: CheckListItem;
		jobPost?: JobPostGETModel | null;
		application?: Applicant;
	}): boolean {
		const matchedProjectLocation = checklistItem?.project_locations?.some(
			(location: any) => location?._id === jobPost?.extra_details?.job_country?._id,
		);
		// in case if it was bulk feedback , so we have alot of applications , we consider it as matched
		const isApplicationMissing = !application;

		// check if candidate nationality matches
		const candidateNationalityMatched =
			isApplicationMissing ||
			checklistItem?.candidate_nationalities?.some(
				(nationality: any) =>
					nationality._id ===
					(application?.jobseeker?.nationality?._id || application?.jobseeker?.nationality),
			);
		// check if candidate country of residence matches
		const candidateCountryOfResidenceMatched =
			isApplicationMissing ||
			checklistItem?.countries_of_residence?.some(
				(country: any) =>
					country._id ===
					(application?.jobseeker?.current_country_of_residence?._id ||
						application?.jobseeker?.current_country_of_residence),
			);

		return (
			// if exclude and not match or not exclude and match or no locations selected at all
			((checklistItem?.exclude_project_locations && !matchedProjectLocation) ||
				(!checklistItem?.exclude_project_locations && matchedProjectLocation) ||
				!checklistItem?.project_locations?.length) &&
			// if exclude and not match or not exclude and match or no nationalities selected at all
			((checklistItem?.exclude_candidate_nationalities && !candidateNationalityMatched) ||
				(!checklistItem?.exclude_candidate_nationalities && candidateNationalityMatched) ||
				!checklistItem?.candidate_nationalities?.length) &&
			// if exclude and not match or not exclude and match or no countries selected at all
			((checklistItem?.exclude_countries_of_residence && !candidateCountryOfResidenceMatched) ||
				(!checklistItem?.exclude_countries_of_residence && candidateCountryOfResidenceMatched) ||
				!checklistItem?.countries_of_residence?.length) &&
			// check if salary scale units in checklist item exact matches salary scale units in jobPost
			(!checklistItem?.salary_scale_units?.length ||
				checklistItem?.salary_scale_units?.length ===
					jobPost?.extra_details.salary_scale_units?.filter(unit =>
						checklistItem?.salary_scale_units?.some(
							unitItem =>
								unitItem?.level === (unit?.level?._id || unit.level) && unitItem._id === unit._id,
						),
					)?.length)
		);
	}

	isCurrentUserApprovedChecklist({
		checklistItem,
		jobPost,
	}: {
		checklistItem: CheckListItem;
		jobPost: JobPostGETModel | null;
	}): boolean {
		const userType = this.currentUserService.getUserType();
		const roleAccessMap = {
			[IN_CHARGE.RECRUITER]: this.canRecruiterViewChecklistItem({ jobPost }),
			[IN_CHARGE.HIRING_MANAGER]: this.canHiringManagerViewChecklistItem({ jobPost }),
			[IN_CHARGE.OFFICER]: this.currentUserService.isOnBoarding(),
			[IN_CHARGE.AGENCY]: userType === USER_TYPES.AGENCY,
			[IN_CHARGE.CANDIDATE]: userType === USER_TYPES.JOB_SEEKER,
		};
		const allowedRoles = Object.entries(roleAccessMap)
			.filter(([_, hasAccess]) => hasAccess)
			.map(([role]) => role);
		return checklistItem.can_confirm
			?.filter(level =>
				[
					CHECKLIST_STATUS_CODE.ACCEPTED,
					CHECKLIST_STATUS_CODE.CONFIRMED,
					CHECKLIST_STATUS_CODE.REJECTED,
				].includes(level?.approved),
			) // approved true or false
			?.some(level => {
				return (
					level.approvers?.some(inchargeUser => allowedRoles.includes(inchargeUser)) ||
					level.officer_approvers?.some(officer => this.userId === officer._id)
				);
			});
	}

	isChecklistCompleted({ item }: { item: CheckListItem }): boolean {
		return (
			(item.incharge_levels || []).every(level => level.status === CHECKLIST_INCHARGE_STATUS.COMPLETED) &&
			(item.can_confirm || []).every(level =>
				[CHECKLIST_STATUS_CODE.ACCEPTED, CHECKLIST_STATUS_CODE.CONFIRMED].includes(level?.approved),
			)
		);
	}

	showChecklistItem({
		item,
		jobPost,
		application,
		withFilteration,
		isCompletedActionsView = false,
		isPendingActionsView = false,
	}: {
		item: CheckListItem;
		jobPost: JobPostGETModel | null;
		application: Applicant;
		withFilteration?: boolean;
		isCompletedActionsView?: boolean;
		isPendingActionsView?: boolean;
	}): boolean {
		const hasHiringProcessPermission = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS,
		);
		const isCurrentUserDidLastAction = item.actions?.[0]?.created_by?._id?._id === this.userId;
		const isRecruiter = this.canRecruiterViewChecklistItem({ jobPost });
		const isOfficer = this.currentUserService.isOnBoarding();
		const isHiringManager = this.canHiringManagerViewChecklistItem({ jobPost });
		const isAgency = this.currentUserService.getUserType() === USER_TYPES.AGENCY;
		const isJobSeeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
		const isSuperAdmin = this.currentUserService.isSuperAdmin();

		const { request_on_demand, on_demand, assign_incharge_during_hiring_process, defined_incharge } = item || {};

		if (
			(request_on_demand && !on_demand?.shared) ||
			(assign_incharge_during_hiring_process && !defined_incharge?.defined)
		) {
			return hasHiringProcessPermission || isRecruiter;
		}

		if (isSuperAdmin) {
			const isChecklistCompleted = this.isChecklistCompleted({ item });
			if (isCompletedActionsView) {
				return isChecklistCompleted;
			}
			if (isPendingActionsView) {
				return !isChecklistCompleted;
			}
			return true;
		}

		if (isCompletedActionsView) {
			return (
				isCurrentUserDidLastAction ||
				this.isCurrentUserIncharge({ checklistItem: item, isCompletedHisAction: true, jobPost }) ||
				this.isCurrentUserApprovedChecklist({ checklistItem: item, jobPost })
			);
		}

		if (!isPendingActionsView && isCurrentUserDidLastAction) {
			return true;
		}

		const isChecklistItemMatchedWithCandidateAndJobPost = this.isChecklistItemMatchedWithCandidateAndJobPost({
			checklistItem: item,
			jobPost,
			application,
		});

		if (isChecklistItemMatchedWithCandidateAndJobPost) {
			//check if the current incharge user did the action before
			if (
				!isPendingActionsView &&
				this.isCurrentUserIncharge({ checklistItem: item, isCompletedHisAction: true, jobPost })
			) {
				return true;
			}
			// return true if the current user role is listed in the "incharge" roles
			// if super admin, can do anything, if recruiter, need to see it to approve/reject
			if (
				isSuperAdmin ||
				(!withFilteration &&
					(isRecruiter ||
						hasHiringProcessPermission ||
						this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION)))
			) {
				return true;
			}

			let isCurrentUserInchargeOrApprover = false;
			const isUserCurrentApproverHasCanConfirm =
				!isPendingActionsView &&
				this.jobPostListService.isUserCurrentApproverHasCanConfirm({
					approvers: item?.can_confirm,
					currentUserId: this.userId,
				});

			// check for recruiter
			if (withFilteration && isRecruiter) {
				const recruiterKey = IN_CHARGE.RECRUITER;
				isCurrentUserInchargeOrApprover ||=
					isUserCurrentApproverHasCanConfirm ||
					item?.incharge?.includes(recruiterKey) ||
					item?.current_approver?.approvers?.includes(recruiterKey);
			}
			// check for agency
			if (isAgency) {
				isCurrentUserInchargeOrApprover ||=
					item?.incharge?.includes(USER_TYPES.AGENCY) ||
					item?.current_approver?.approvers?.includes(IN_CHARGE.AGENCY);
			}
			// check for jobseeker
			if (isJobSeeker) {
				isCurrentUserInchargeOrApprover ||=
					item.available_for_job_seeker ||
					item?.incharge?.some(incharge => incharge === IN_CHARGE.CANDIDATE) ||
					item?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.CANDIDATE);
			}
			// check for officer
			if (isOfficer) {
				isCurrentUserInchargeOrApprover ||=
					isUserCurrentApproverHasCanConfirm ||
					(item?.incharge?.includes(IN_CHARGE.OFFICER) &&
						!!item?.incharge_officers?.some(({ _id }) => this.userId === _id)) ||
					(item?.current_approver?.approvers?.includes(IN_CHARGE.OFFICER) &&
						this.jobPostListService.isUserCurrentApprover({
							approvers: item?.current_approver?.officer_approvers,
							currentUserId: this.userId,
						}));
			}
			// check for hiring manager
			if (isHiringManager) {
				isCurrentUserInchargeOrApprover ||=
					isUserCurrentApproverHasCanConfirm ||
					item?.incharge?.some(incharge => incharge === IN_CHARGE.HIRING_MANAGER) ||
					item?.current_approver?.approvers?.some(approver => approver === IN_CHARGE.HIRING_MANAGER);
			}
			return isCurrentUserInchargeOrApprover;
		}

		return false;
	}
	private isCurrentApproverActionAllowed({
		item,
		approvers,
		allowedRoles,
		canUserAct,
		isCompletedActionsView,
	}: {
		item: CheckListItem;
		approvers: string[];
		allowedRoles: string[];
		canUserAct: boolean;
		isCompletedActionsView: boolean;
	}): boolean {
		const isActionAllowed = [
			CHECKLIST_STATUS_CODE.WAITING,
			CHECKLIST_STATUS_CODE.PENDING,
			CHECKLIST_STATUS_CODE.REJECTED,
		].includes(item.current_approver.approved);

		const isActionShowInSharedApplicants =
			[CHECKLIST_STATUS_CODE.PENDING].includes(item.current_approver.approved) &&
			approvers.some(approver => allowedRoles.includes(approver));

		return (
			(canUserAct && isActionAllowed && !isCompletedActionsView) ||
			(isCompletedActionsView && !isActionShowInSharedApplicants)
		);
	}
	isChecklistItemPendingAction({
		item,
		jobPost,
		shouldCheckStatus,
		isCompletedActionsView,
	}: {
		item: CheckListItem;
		shouldCheckStatus?: boolean;
		jobPost: JobPostGETModel;
		isCompletedActionsView: boolean;
	}): boolean {
		if (!shouldCheckStatus) {
			return true;
		}
		const approvers = item?.current_approver?.approvers;
		const userType = this.currentUserService.getUserType();
		const roleAccessMap = {
			[IN_CHARGE.RECRUITER]: this.canRecruiterViewChecklistItem({ jobPost }),
			[IN_CHARGE.HIRING_MANAGER]: this.canHiringManagerViewChecklistItem({ jobPost }),
			[IN_CHARGE.OFFICER]: this.currentUserService.isOnBoarding(),
			[IN_CHARGE.AGENCY]: userType === USER_TYPES.AGENCY,
			[IN_CHARGE.CANDIDATE]: userType === USER_TYPES.JOB_SEEKER,
		};
		const isSuperAdmin = this.currentUserService.isSuperAdmin();
		const allowedRoles = Object.entries(roleAccessMap)
			.filter(([_, hasAccess]) => hasAccess)
			.map(([role]) => role);
		const canUserAct = this.currentUserService.isSuperAdmin() || approvers?.some(role => roleAccessMap[role]);

		/* ---------------- INCHARGE LEVELS ---------------- */
		const inchargeLevels = item?.incharge_levels;
		if (inchargeLevels?.length && !!inchargeLevels?.[0].status) {
			const allCompleted = item.incharge_levels?.every((level: InchargeLevels) =>
				[CHECKLIST_INCHARGE_STATUS.COMPLETED].includes(level.status || ''),
			);
			const hasPendingWithIncharge = item.incharge_levels?.some(
				(level: InchargeLevels) =>
					[CHECKLIST_INCHARGE_STATUS.PENDING].includes(level.status || '') && level.incharge?.length,
			);
			if (item?.two_way_upload) {
				const hasActions = !!item?.actions?.length;

				const isActionAllowed =
					(hasActions
						? isCompletedActionsView
							? item?.incharge
							: item?.level2_incharge
						: item?.level1_incharge
					)?.some(incharge => allowedRoles.includes(incharge)) || isSuperAdmin;
				/* ---------- CURRENT APPROVER ---------- */
				if (approvers?.length) {
					return this.isCurrentApproverActionAllowed({
						item,
						approvers,
						allowedRoles,
						canUserAct,
						isCompletedActionsView,
					});
				}
				/* ---------- COMPLETED ACTIONS VIEW ---------- */
				if (isCompletedActionsView) {
					return isActionAllowed;
				}
				const responseStatus = item?.actions?.[0]?.response?.status;
				if (responseStatus) {
					return isActionAllowed && responseStatus !== CHECKLIST_STATUS_CODE.ACCEPTED;
				}
				return isActionAllowed;
			}

			if (!allCompleted && hasPendingWithIncharge) {
				const isActionAllowed = item.incharge_levels?.some(
					(level: InchargeLevels) =>
						[CHECKLIST_INCHARGE_STATUS.PENDING].includes(level.status || '') &&
						(level?.incharge?.some(incharge => allowedRoles.includes(incharge)) || isSuperAdmin),
				);
				if (approvers?.length) {
					return canUserAct && isActionAllowed;
				}
				return isActionAllowed;
			}
		}
		/* ---------------- CURRENT APPROVER ---------------- */
		if (approvers?.length) {
			return this.isCurrentApproverActionAllowed({
				item,
				approvers,
				allowedRoles,
				canUserAct,
				isCompletedActionsView,
			});
		}
		/* ---------------- CAN CONFIRM ---------------- */
		if (item?.can_confirm?.length && !isCompletedActionsView) {
			const lastApprover = item.can_confirm[item.can_confirm.length - 1] as Approver;
			const isActionAllowed = [
				CHECKLIST_STATUS_CODE.PENDING,
				CHECKLIST_STATUS_CODE.REJECTED,
				CHECKLIST_STATUS_CODE.WAITING,
			].includes(lastApprover.approved);
			const isActionShowInSharedApplicants =
				[CHECKLIST_STATUS_CODE.PENDING].includes(lastApprover.approved) &&
				lastApprover.approvers.some(approver => allowedRoles.includes(approver));
			if (approvers?.length) {
				return (
					(canUserAct && isActionAllowed && !isCompletedActionsView) ||
					(isCompletedActionsView && !isActionShowInSharedApplicants)
				);
			}
			return (
				(isActionAllowed && !isCompletedActionsView) ||
				(isCompletedActionsView && !isActionShowInSharedApplicants)
			);
		}
		return false;
	}

	fillItems({
		category,
		application,
		jobPost,
		checklistValues,
		withFilteration,
		isCompletedActionsView = false,
		isPendingActionsView = false,
	}: {
		category: ActionCategory;
		application: Applicant;
		jobPost: JobPostGETModel;
		checklistValues: ChecklistResponse[];
		withFilteration?: boolean;
		isCompletedActionsView?: boolean;
		shouldCheckStatus?: boolean;
		isPendingActionsView?: boolean;
	}): ActionCategory {
		const checkListWithCurrentApprover = category?.check_list?.map((checkListItem: CheckListItem) => {
			const matchedChecklistValue = checklistValues?.find(
				item => String(item?.checklist?._id) === String(checkListItem?._id),
			);
			const { checklist = {}, actions = [] } = matchedChecklistValue || {};
			const {
				incharge,
				incharge_officers,
				incharge_levels,
				current_approver,
				can_confirm,
				cc_stakeholders_roles = [],
				bcc_stakeholders_roles = [],
				on_demand,
				defined_incharge,
				level1_incharge,
				level2_incharge,
			} = checklist as CheckListItem;
			return {
				...checkListItem,
				incharge: incharge || checkListItem?.incharge,
				incharge_officers: incharge_officers || checkListItem?.incharge_officers,
				incharge_levels: incharge_levels || checkListItem?.incharge_levels,
				current_approver: current_approver as Approver,
				can_confirm: can_confirm || checkListItem?.can_confirm,
				cc_stakeholders_roles,
				bcc_stakeholders_roles,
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
					return this.showChecklistItem({
						item,
						jobPost,
						application,
						withFilteration,
						isCompletedActionsView,
						isPendingActionsView,
					});
				}) || [],
		};
		return category;
	}

	// return true if the current user role is listed in the "incharge" roles
	isCurrentUserIncharge(data: {
		checklistItem: CheckListItem;
		isCompletedHisAction?: boolean;
		jobPost?: JobPostGETModel | null;
	}): boolean {
		const allowedUsers: string[] = [];
		// check if recruiter

		if (this.canRecruiterViewChecklistItem({ jobPost: data.jobPost })) {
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
		if (this.canHiringManagerViewChecklistItem({ jobPost: data.jobPost })) {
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
		return !!checklistItem?.incharge_officers?.some(({ _id }) => this.userId === _id);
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
						level.incharge_officers?.some(officerId => this.userId === officerId),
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
			levels.map(({ incharge, incharge_officers }) => {
				return new FormGroup({
					incharge: new FormControl(incharge || [], Validators.required),
					...(incharge_officers.length && {
						incharge_officers: new FormControl(incharge_officers || [], [Validators.required]),
					}),
				});
			}),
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
		params,
	}: {
		jobApplicationId: string;
		params?: Params;
	}): Observable<{ name: string; value: string }[]> {
		return this.http
			.get<{ name: string; value: string }[]>(
				apiPaths.admin.talentAcquisition.checklistVariables.replace('{application_id}', jobApplicationId),
				{ params },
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

	getReferenceCheckList({
		jobApplicationId,
	}: {
		jobApplicationId: string;
	}): Observable<ReferenceCheckEasyApprovalDetails[]> {
		return this.http.get<ReferenceCheckEasyApprovalDetails[]>(
			apiPaths.admin.talentAcquisition.referenceCheckList.replace('{application_id}', jobApplicationId),
		);
	}
}
