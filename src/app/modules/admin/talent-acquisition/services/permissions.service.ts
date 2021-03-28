import { Injectable } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants';
import { Admin } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	constructor(private userService: CurrentUserService, private currentUserService: CurrentUserService) {}

	isAllowedAction(): boolean {
		return true;
	}

	isHiringManager(recruiters: Admin[]): boolean {
		// check if the current user is a hiring manager and not a super admin or a recruiter for this job or has basic permission
		return (
			this.userService.hasFixedRole('hiring_manager') &&
			!this.userService.isSuperAdmin() &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW) &&
			!this.isRecruiterForJob(recruiters)
		);
	}

	isRecruiterForJob(recruiters: Admin[]): boolean {
		if (this.userService.hasFixedRole('recruiter')) {
			for (const recruiter of recruiters) {
				if (this.currentUserService.getUserData().user._id === recruiter._id) {
					return true;
				}
			}
		}
		return false;
	}
}
