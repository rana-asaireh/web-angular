import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES } from '@shared/constants';

export class Actions {
	BudgetedVacanciesActions = [
		{ key: 'create_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'request_job', roles: ['super_admin', 'hiring_manager', 'recruiter'] },
		{ key: 'approve_job', roles: ['super_admin', 'approver'] },
		{ key: 'reject_job', roles: ['super_admin', 'approver'] },
		{ key: 'delete_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'modify_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'view_job', roles: [] },
		{ key: 'cancel_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'put_on_hold', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'publish_job', roles: ['super_admin', 'recruiter'] },
	];
	constructor(private userService: CurrentUserService) {}

	isAdmin(): boolean {
		return this.userService.hasPermission(''); // to be changed
	}

	isHiringManager(): boolean {
		return this.userService.hasFixedRole(FIXED_ROLES[0].key);
	}

	isApprover(): boolean {
		return this.userService.hasFixedRole(FIXED_ROLES[4].key);
	}

	isRecruiter(): boolean {
		return this.userService.hasFixedRole(FIXED_ROLES[1].key);
	}
}
