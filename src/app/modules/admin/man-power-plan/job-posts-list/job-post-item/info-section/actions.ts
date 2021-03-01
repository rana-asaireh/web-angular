import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FIXED_ROLES } from '@shared/constants';

export class Actions {
	BudgetedVacanciesActions = [
		{ key: 'create_job', roles: ['super_admin', 'hiring_manager'] },
		{
			key: 'request_job',
			label: 'man_power_plan.request_job',
			roles: ['super_admin', 'hiring_manager', 'recruiter'],
		},
		{ key: 'approve_job', label: 'man_power_plan.approve_job', roles: ['super_admin', 'approver'] },
		{ key: 'reject_job', label: 'man_power_plan.reject_job', roles: ['super_admin', 'approver'] },
		{ key: 'delete_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'modify_job', roles: ['super_admin', 'hiring_manager'] },
		{
			key: 'details',
			label: 'man_power_plan.details',
			roles: ['super_admin', 'hiring_manager', 'approver', 'recruiter'],
		},
		{ key: 'put_on_hold', label: 'man_power_plan.put_on_hold', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'cancel_job', label: 'man_power_plan.cancel_job', roles: ['super_admin', 'hiring_manager'] },
		{ key: 'publish_job', label: 'man_power_plan.publish_job', roles: ['super_admin', 'recruiter'] },
	];

	actions: any[] = [];
	constructor(private userService: CurrentUserService) {}

	getActions(): any[] {
		this.actions = [];
		const roles = this.userService.getUserRoles();
		for (const action of this.BudgetedVacanciesActions) {
			for (const role of roles) {
				if (action.roles.indexOf(role) > -1) {
					this.actions.push(action);
					break;
				}
			}
		}
		return this.actions;
	}

	filterActions(status: string): any[] {
		let filteredActions = [];
		if (status === 'Requested - Pending') {
			// cancel, put on hold
			filteredActions = this.actions.filter(action => {
				return action.key === 'cancel_job' || action.key === 'put_on_hold';
			});
		} else if (status === 'Requested - Approved') {
			// publish, cancel, put on hold, request again
			filteredActions = this.actions.filter(action => {
				return action.key === 'publish_job' || action.key === 'cancel_job' || action.key === 'put_on_hold';
			});
		} else if (status === 'Requested - Rejected') {
			// details, cancel, put on hold
			filteredActions = this.actions.filter(action => {
				return action.key === 'details' || action.key === 'cancel_job' || action.key === 'put_on_hold';
			});
			filteredActions.push({
				key: 'request_job',
				label: 'man_power_plan.request_again',
				roles: ['super_admin', 'hiring_manager', 'recruiter'],
			});
		} else if (status === 'Requested - On Hold') {
			// request, cancel
			filteredActions = this.actions.filter(action => {
				return action.key === 'request_job' || action.key === 'cancel_job' || action.key === 'details';
			});
		} else if (status === 'Requested - Cancelled') {
			// details
			filteredActions = this.actions.filter(action => {
				return action.key === 'details';
			});
		} else if (status === 'Published - Active') {
		} else if (status === 'Published - Expired') {
		} else if (status === 'Published - On Hold') {
		} else if (status === 'Published - Cancelled') {
		} else {
			// request
			filteredActions = this.actions.filter(action => {
				return action.key === 'request_job';
			});
		}
		return filteredActions;
		// console.log(status)
		// return this.BudgetedVacanciesActions;
	}

	getReceivedJobActions(): any[] {
		const arr = [];
		const roles = this.userService.getUserRoles();
		if (roles.indexOf('super_admin') > -1 || roles.indexOf('approver') > -1) {
			arr.push(this.BudgetedVacanciesActions[2]); // approve
			arr.push(this.BudgetedVacanciesActions[3]); // reject
		}
		return arr;
	}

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
