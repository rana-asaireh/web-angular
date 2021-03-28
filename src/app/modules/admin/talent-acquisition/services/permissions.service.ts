import { Injectable } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	constructor(private userService: CurrentUserService) {}

	isAllowedAction(): boolean {
		return true;
	}

	isHiringManager(): boolean {
		// check if the current user is a hiring manager and not a super admin or a recruiter
		return (
			this.userService.hasFixedRole('hiring_manager') &&
			!this.userService.isSuperAdmin() &&
			!this.userService.hasFixedRole('recruiter')
		);
	}
}
