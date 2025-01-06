import { Injectable } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class ActionModalsService {
	constructor(private currentUserService: CurrentUserService) {}

	canCreateFolder(): boolean {
		return this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_CREATE);
	}
}
