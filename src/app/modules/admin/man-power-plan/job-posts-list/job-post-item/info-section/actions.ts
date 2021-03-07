import { CurrentUserService } from '@shared/services/current-user/current-user.service';

export class Actions {
	allActions = [
		{ key: 'create_job', roles: ['hiring_manager'] },
		{
			key: 'request_job',
			label: 'man_power_plan.request_job',
			roles: ['hiring_manager', 'recruiter'],
		},
		{
			key: 're_request_job',
			label: 'man_power_plan.request_again',
			roles: ['hiring_manager', 'recruiter'],
		},
		{ key: 'delete_job', roles: ['hiring_manager'] },
		{ key: 'modify_job', roles: ['hiring_manager'] },
		{
			key: 'details',
			label: 'man_power_plan.details',
			roles: ['hiring_manager', 'recruiter'],
		},
		{ key: 'put_on_hold', label: 'man_power_plan.put_on_hold', roles: ['hiring_manager'] },
		{ key: 'cancel_job', label: 'man_power_plan.cancel_job', roles: ['hiring_manager'] },
		{ key: 'close_job', label: 'man_power_plan.close_job', roles: ['hiring_manager'] },
		{ key: 'open_job', label: 'man_power_plan.open_job', roles: ['hiring_manager'] },
		{ key: 'publish_job', label: 'man_power_plan.publish_job', roles: ['recruiter'] },
	];

	receivedJobActionsArr = [
		{ key: 'approve_job', label: 'man_power_plan.approve_job', roles: [] },
		{ key: 'reject_job', label: 'man_power_plan.reject_job', roles: [] },
	];

	actions: any[] = [];
	constructor(private userService: CurrentUserService) {}

	getActions(): any[] {
		this.actions = [];
		if (this.userService.isSuperAdmin()) {
			this.actions = this.allActions;
			return this.actions;
		}
		const roles = this.userService.getUserRoles();
		for (const action of this.allActions) {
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
			// publish, cancel, put on hold
			filteredActions = this.actions.filter(action => {
				return action.key === 'publish_job' || action.key === 'cancel_job' || action.key === 'put_on_hold';
			});
		} else if (status === 'Requested - Rejected') {
			// details, cancel, put on hold, request again
			filteredActions = this.actions.filter(action => {
				return (
					action.key === 'details' ||
					action.key === 'cancel_job' ||
					action.key === 'put_on_hold' ||
					action.key === 're_request_job'
				);
			});
		} else if (status === 'Requested - On Hold') {
			// request, cancel, details
			filteredActions = this.actions.filter(action => {
				return action.key === 'request_job' || action.key === 'cancel_job' || action.key === 'details';
			});
		} else if (status === 'Requested - Cancelled') {
			// details
			filteredActions = this.actions.filter(action => {
				return action.key === 'details';
			});
		} else if (status === 'Published - Active') {
			// close, cancel, put on hold
			filteredActions = this.actions.filter(action => {
				return action.key === 'close_job' || action.key === 'cancel_job' || action.key === 'put_on_hold';
			});
		} else if (status === 'Published - Expired') {
			// close, cancel, open
			filteredActions = this.actions.filter(action => {
				return action.key === 'close_job' || action.key === 'cancel_job' || action.key === 'open_job';
			});
		} else if (status === 'Published - On Hold') {
			// close, cancel, open
			filteredActions = this.actions.filter(action => {
				return action.key === 'close_job' || action.key === 'cancel_job' || action.key === 'open_job';
			});
		} else if (status === 'Published - Cancelled') {
			// no action is allowed
			return [];
		} else {
			// request
			filteredActions = this.actions.filter(action => {
				return action.key === 'request_job';
			});
		}
		return filteredActions;
	}

	getReceivedJobActions(): any[] {
		return this.receivedJobActionsArr;
	}
}
