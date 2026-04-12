import { Injectable } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActionCategory, CheckListItem, InchargeLevels, Stage } from '@shared/models/stages.model';
import { Router } from '@angular/router';
import { CurrentStage } from '@shared/models/process-logs.model';
import { ADMIN_ROLES, APPLICANT_ACTIONS_KEYS, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { USER_TYPES } from '@shared/constants/users';
import { STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { TalentAcquisitionService } from './talent-acquisition.service';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	actionsListForRecruiter: string[] = [];
	constructor(
		private userService: CurrentUserService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
	) {
		this.actionsListForRecruiter = [
			ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS,
			ADMIN_ROLES.JOB_APPLICATION_ADD_TAG,
			ADMIN_ROLES.FOLDERS_ADD_TO_FOLDER,
			ADMIN_ROLES.JOB_APPLICATION_RATE_APPLICANT,
			ADMIN_ROLES.JOB_APPLICATION_SHOW_APPLICANT_HISTORY,
			ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT,
		];
	}

	canDoActionOnInternalDataHub({ websiteSettings }: { websiteSettings: WebsiteSettings }): boolean {
		return (
			this.router.url.includes('candidate-search') &&
			!this.router.url.includes('profile') &&
			websiteSettings?.enable_internal_data_hub
		);
	}

	isAllowedAction(action: string = '', additionalData: any = {}): boolean {
		const { websiteSettings } = additionalData;
		if (action === ADMIN_ROLES.JOB_APPLICATION_SHARE_WITH_AGENCY) {
			// get matched object from stages_clone with current stage
			const matchedCurrentStageCopy = additionalData.jobDetails?.stages_clone?.find((stage: Stage) => {
				return additionalData.applicationData.current_stage.stage?._id === stage?._id;
			});

			const checklistWithUploadAction = matchedCurrentStageCopy?.actions?.find((actionItem: any) => {
				return actionItem.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
			});

			// // check if there is Agency in inCharge array
			const inChargeAgency = !!matchedCurrentStageCopy?.categories?.some((category: ActionCategory) => {
				if (category.check_list) {
					return category.check_list?.some((checkListItem: CheckListItem) => {
						// there is a case when incharge users are not defined, we need to check them from checklist actions, not stages clones
						const currentChecklist =
							additionalData?.checklistValues?.find(
								({ checklist }: ChecklistResponse) => checklist?._id === checkListItem?._id,
							)?.checklist || checkListItem;

						const {
							assign_incharge_during_hiring_process,
							defined_incharge,
							incharge_levels,
							level1_incharge,
							level2_incharge,
							current_approver,
						} = currentChecklist || {};

						const hasAgencyInCharge =
							((!assign_incharge_during_hiring_process || defined_incharge?.defined) &&
								incharge_levels?.some((inCharge: InchargeLevels) => {
									return inCharge.incharge.includes(USER_TYPES.AGENCY);
								})) ||
							level1_incharge?.includes(USER_TYPES.AGENCY) ||
							level2_incharge?.includes(USER_TYPES.AGENCY) ||
							current_approver?.approvers?.some((approver: string) => {
								return approver === USER_TYPES.AGENCY;
							});
						return hasAgencyInCharge;
					});
				}
				return;
			});
			// show share to agency in case the object has action checlist with upload and categories - inCharge array has agency type
			return (
				this.isApplicationPages() &&
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.isRecruiter() ||
					this.currentUserService.hasPermission(action)) &&
				!!(checklistWithUploadAction && inChargeAgency)
			);
		} else if (action === ADMIN_ROLES.FOLDERS_REMOVE_FROM_FOLDER) {
			// show this action only if in folders page
			return (
				this.router.url.includes('folders') &&
				!this.currentUserService.hasOnlyOneFixedRole(FIXED_ROLES_KEYS.INTERVIEWER)
			);
		} else if (
			action === ADMIN_ROLES.JOB_APPLICATION_APPLY_APPLICANT &&
			this.router.url.includes('candidate-search')
		) {
			// if we're in candidate search, show this action only for users with apply permission
			return (
				this.currentUserService.isSuperAdmin() ||
				this.userService.isSiteEmployer() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_APPLY)
			);
		} else if (action === 'view_internal_database_fields' || action === 'edit_internal_database_fields') {
			return (
				this.router.url.includes('candidate-search') &&
				!this.router.url.includes('profile') &&
				additionalData?.websiteSettings?.internal_database &&
				additionalData?.applicationData?.jobseeker?.from_internal_database &&
				((this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATABASE_EDIT_DETAILS) &&
					action === 'edit_internal_database_fields') ||
					(this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATABASE_VIEW_DETAILS) &&
						action === 'view_internal_database_fields'))
			);
		} else if (
			[
				APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS,
				APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS,
			].includes(action)
		) {
			return (
				this.canDoActionOnInternalDataHub({ websiteSettings }) &&
				additionalData?.applicationData?.jobseeker?.from_internal_data_hub &&
				((this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATA_HUB_EDIT_DETAILS) &&
					action === APPLICANT_ACTIONS_KEYS.EDIT_INTERNAL_DATA_HUB_FIELDS) ||
					(this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATA_HUB_VIEW_DETAILS) &&
						action === APPLICANT_ACTIONS_KEYS.VIEW_INTERNAL_DATA_HUB_FIELDS))
			);
		} else if (action === 'move_to_internal_database') {
			return (
				this.router.url.includes('candidate-search') &&
				!this.router.url.includes('profile') &&
				additionalData?.websiteSettings?.internal_database &&
				!additionalData?.applicationData?.jobseeker?.from_internal_database &&
				this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATABASE_CONVERT) &&
				!additionalData.websiteSettings.multi_employer_enabled
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.MOVE_TO_INTERNAL_DATA_HUB) {
			return (
				this.canDoActionOnInternalDataHub({ websiteSettings }) &&
				!additionalData?.applicationData?.jobseeker?.from_internal_data_hub &&
				this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATA_HUB_CONVERT) &&
				!additionalData.websiteSettings.multi_employer_enabled
			);
		} else if (action === ADMIN_ROLES.JOB_APPLICATION_SHOW_JOB_DETAILS) {
			return (
				this.isApplicationPages() &&
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.isRecruiter() ||
					this.currentUserService.hasPermission(action) ||
					this.currentUserService.isHiringManager() ||
					this.currentUserService.isOnBoarding())
			);
		} else if (
			(ADMIN_ROLES.JOB_APPLICATION_REJECT_APPLICANT === action && this.isApplicationPages()) ||
			ADMIN_ROLES.JOB_APPLICATION_MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE === action
		) {
			console.log('here ?', ADMIN_ROLES.JOB_APPLICATION_MOVE_SHARED_APPLICANT_TO_UNSUCCESSFUL_STAGE === action);
			return (
				![STAGE_ORDER.SUCCESSFUL, STAGE_ORDER.UNSUCCESSFUL, STAGE_ORDER.JUNK].includes(
					(additionalData as CurrentStage).stage?.order,
				) &&
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.isRecruiter() ||
					this.currentUserService.hasPermission(action))
			);
		} else if (
			[ADMIN_ROLES.JOB_APPLICATION_DOWNLOAD_PROFILE, ADMIN_ROLES.JOB_APPLICATION_RANK].indexOf(action) > -1
		) {
			return (
				this.isApplicationPages() &&
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.isRecruiter() ||
					this.currentUserService.hasPermission(action))
			);
		} else if (ADMIN_ROLES.JOB_APPLICATION_VIEW_DOCUMENTS === action) {
			return (
				this.currentUserService.isSuperAdmin() ||
				this.userService.isSiteEmployer() ||
				this.userService.isSiteManager() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.hasPermission(action)
			);
		} else if (ADMIN_ROLES.JOB_APPLICATION_MOVE_CANDIDATE_TO_NEXT_STAGE === action) {
			return (
				this.isApplicationPages() &&
				![STAGE_ORDER.SUCCESSFUL, STAGE_ORDER.UNSUCCESSFUL, STAGE_ORDER.JUNK].includes(
					(additionalData as CurrentStage).stage?.order,
				) &&
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.hasPermission(action))
			);
		} else if (action === ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) {
			return (
				this.currentUserService.isSuperAdmin() ||
				this.userService.isSiteEmployer() ||
				this.userService.isSiteManager() ||
				this.currentUserService.isRecruiter() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST)
			);
		} else if (action === ADMIN_ROLES.JOB_POST_SHARED_APPLICANTS_VIEW_VALUATION_FORM) {
			return (
				this.currentUserService.isSuperAdmin() ||
				this.userService.isSiteEmployer() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_SHARED_APPLICANTS_VIEW_VALUATION_FORM)
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.MOVE_CANDIDATE_TO_BLACKLIST) {
			return (
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_BLACKLIST)) &&
				!additionalData?.applicationData?.jobseeker?.blacklisted
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.REMOVE_CANDIDATE_FROM_BLACKLIST) {
			return (
				(this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_BLACKLIST)) &&
				additionalData?.applicationData?.jobseeker?.blacklisted
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.PUT_ON_HOLD) {
			return (
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_CAN_MANAGE_ON_HOLD) &&
				!this.talentAcquisitionService.isOnHoldApplication({ application: additionalData?.applicationData })
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.RELEASE_HOLD) {
			return (
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_CAN_MANAGE_ON_HOLD) &&
				this.talentAcquisitionService.isOnHoldApplication({ application: additionalData?.applicationData })
			);
		} else if (action === APPLICANT_ACTIONS_KEYS.VIEW_SORTING_CRITIRIAS) {
			return !!additionalData?.applicationData?.scoring_criteria?.length;
		} else {
			if (this.actionsListForRecruiter.indexOf(action) > -1) {
				return (
					this.currentUserService.isSuperAdmin() ||
					this.userService.isSiteEmployer() ||
					this.currentUserService.isRecruiter() ||
					this.currentUserService.hasPermission(action)
				);
			}
			return this.currentUserService.isSuperAdmin() || this.currentUserService.hasPermission(action);
		}
	}

	hasAccessToAllStages(recruiters: Admin[]): boolean {
		return (
			this.userService.isSuperAdmin() ||
			this.userService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST) ||
			this.isRecruiterForJob(recruiters)
		);
	}

	isRecruiterForJob(recruiters: Admin[]): boolean {
		if (this.userService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)) {
			for (const recruiter of recruiters) {
				if (this.currentUserService.getUserData().user._id === recruiter._id) {
					return true;
				}
			}
		}
		return false;
	}

	isApplicationPages(): boolean {
		return this.router.url.includes('application-details') || this.router.url.includes('application');
	}

	canAccessCandidateProfile(): boolean {
		return (
			this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_DETAILS) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER)
		);
	}
}
