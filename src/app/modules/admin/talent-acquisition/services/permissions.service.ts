import { Injectable } from '@angular/core';
import { ADMIN_ROLES, FIXED_ROLES_KEYS, STAGE_ACTIONS, STAGE_ORDER, USER_TYPES } from '@shared/constants';
import { Admin } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActionCategory, CheckListItem, Stage } from '@shared/models/stages.model';
import { Router } from '@angular/router';
import { CurrentStage } from '@shared/models/process-logs.model';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	constructor(
		private userService: CurrentUserService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	isAllowedAction(action: string = '', additionalData: any = {}): boolean {
		if (action === 'share_to_agency') {
			// get matched object from stages_clone with current stage
			const matchedCurrentStageCopy = additionalData.jobDetails?.stages_clone?.find((stage: Stage) => {
				return additionalData.applicationData.current_stage.stage._id === stage._id;
			});

			const checklistWithUploadAction = matchedCurrentStageCopy?.actions?.find((actionItem: any) => {
				return actionItem.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
			});

			// // check if there is Agency in inCharge array
			const inChargeAgency = !!matchedCurrentStageCopy?.categories.some((category: ActionCategory) => {
				if (category.check_list) {
					return category.check_list.some((checkListItem: CheckListItem) => {
						return checkListItem.incharge.some((incharge: string) => {
							return incharge === USER_TYPES.AGENCY;
						});
					});
				}
				return;
			});
			// show share to agency in case the object has action checlist with upload and categories - inCharge array has agency type
			return !!(checklistWithUploadAction && inChargeAgency);
		} else if (action === 'remove_from_folder') {
			// show this action only if in folders page
			return (
				this.router.url.includes('folders') &&
				!this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER)
			);
		} else if (action === 'apply_applicant' && this.router.url.includes('candidate-search')) {
			// if we're in candidate search, show this action only for users with apply permission
			return this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_APPLY);
		} else if (action === 'view_internal_database_fields' || action === 'edit_internal_database_fields') {
			return (
				additionalData?.websiteSettings?.internal_database &&
				additionalData?.applicationData?.jobseeker?.from_internal_database
			);
		} else if (action === 'move_to_internal_database') {
			return (
				additionalData?.websiteSettings?.internal_database &&
				!additionalData?.applicationData?.jobseeker?.from_internal_database &&
				this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_DATABASE_CONVERT)
			);
		} else if (
			action === 'rank_application' ||
			action === 'add_tag' ||
			action === 'rate_applicant' ||
			action === 'show_applicant_history' ||
			action === 'add_to_folder'
		) {
			return !this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER);
		} else if (action === 'reject_applicant') {
			return (
				(additionalData as CurrentStage).stage.order !== STAGE_ORDER.UNSUCCESSFUL &&
				!this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER)
			);
		} else if (action === 'view_documents') {
			return (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_DOCUMENTS)
			);
		} else if (action === 'move_candidate_to_next_stage') {
			return (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_MOVE_CANDIDATE_TO_NEXT_STAGE)
			);
		}
		return true;
	}

	hasAccessToAllStages(recruiters: Admin[]): boolean {
		return (
			this.userService.isSuperAdmin() ||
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
}
