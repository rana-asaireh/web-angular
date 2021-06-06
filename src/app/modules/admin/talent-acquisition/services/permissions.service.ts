import { Injectable } from '@angular/core';
import { ADMIN_ROLES, FIXED_ROLES_KEYS, STAGE_ACTIONS, USER_TYPES } from '@shared/constants';
import { Admin } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActionCategory, CheckListItem, Stage } from '@shared/models/stages.model';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	constructor(private userService: CurrentUserService, private currentUserService: CurrentUserService) {}

	isAllowedAction(action: string = '', additionalData: any = {}): boolean {
		if (action === 'share_to_agency') {
			// get matched object from stages_clone with current stage
			const matchedObjectWithCurrentStage = additionalData.jobDetails?.stages_clone?.find((stage: Stage) => {
				return additionalData.applicationData.current_stage.stage._id === stage._id;
			});

			const checklistWithUploadAction = matchedObjectWithCurrentStage?.actions?.find((actionItem: any) => {
				return actionItem.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
			});

			let inChargeAgency = null;

			// check if there is Agency in inCharge array
			matchedObjectWithCurrentStage?.categories.find((category: ActionCategory) => {
				if (category.check_list) {
					category.check_list.find((checkListItem: CheckListItem) => {
						inChargeAgency = checkListItem.incharge.find((incharge: string) => {
							return incharge === USER_TYPES.AGENCY;
						});
					});
				}
			});

			// show share to agency in case the object has action checlist with upload and categories - inCharge array has agency type
			return !!(checklistWithUploadAction && inChargeAgency);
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
