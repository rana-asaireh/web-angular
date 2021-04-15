import { FIXED_ROLES, JOB_POST_ITEM_ACTIONS } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

export class Actions {
	allActions = [
		{ key: JOB_POST_ITEM_ACTIONS.CREATE_JOB, roles: [FIXED_ROLES.hiring_manager.key] },
		{
			key: JOB_POST_ITEM_ACTIONS.REQUEST_JOB,
			label: 'man_power_plan.request_job',
			roles: [FIXED_ROLES.hiring_manager.key, FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.request_job_post_confirmation',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.RE_REQUEST_JOB,
			label: 'man_power_plan.request_again',
			roles: [FIXED_ROLES.hiring_manager.key, FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.re_request_job_post_confirmation',
		},
		{ key: JOB_POST_ITEM_ACTIONS.DELETE_JOB, roles: [FIXED_ROLES.hiring_manager.key] },
		{ key: JOB_POST_ITEM_ACTIONS.MODIFY_JOB, roles: [FIXED_ROLES.hiring_manager.key] },
		{
			key: JOB_POST_ITEM_ACTIONS.DETAILS,
			label: 'man_power_plan.details',
			roles: [FIXED_ROLES.hiring_manager.key],
			icon: 'visibility',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.PUT_ON_HOLD,
			label: 'man_power_plan.put_on_hold',
			roles: [FIXED_ROLES.hiring_manager.key],
			confirmationLabel: 'man_power_plan.put_on_hold_job_post_confirmation',
			icon: 'block',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.CANCEL_JOB,
			label: 'man_power_plan.cancel_job',
			roles: [FIXED_ROLES.hiring_manager.key],
			confirmationLabel: 'man_power_plan.cancel_job_post_confirmation',
			icon: 'remove',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.CLOSE_JOB,
			label: 'man_power_plan.close_job',
			roles: [FIXED_ROLES.hiring_manager.key],
			confirmationLabel: 'man_power_plan.close_job_post_confirmation',
			icon: 'close',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB,
			label: 'man_power_plan.open_job',
			roles: [FIXED_ROLES.hiring_manager.key],
			confirmationLabel: 'man_power_plan.open_job_post_confirmation',
		},
		{
			key: JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			label: 'man_power_plan.publish_job',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.publish_job_post_confirmation',
		},
	];

	receivedJobActionsArr = [
		{
			key: JOB_POST_ITEM_ACTIONS.APPROVE_JOB,
			label: 'man_power_plan.approve_job',
			roles: [],
			confirmationLabel: 'man_power_plan.approve_job_post_confirmation',
		},
		{ key: JOB_POST_ITEM_ACTIONS.REJECT_JOB, label: 'man_power_plan.reject_job', roles: [] },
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
			// cancel, put on hold, details
			filteredActions = this.actions.filter(action => {
				return action.key === 'cancel_job' || action.key === 'put_on_hold' || action.key === 'details';
			});
		} else if (status === 'Requested - Approved') {
			// publish, cancel, put on hold, details
			filteredActions = this.actions.filter(action => {
				return (
					action.key === 'publish_job' ||
					action.key === 'cancel_job' ||
					action.key === 'put_on_hold' ||
					action.key === 'details'
				);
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
			// close, cancel, put on hold, details
			filteredActions = this.actions.filter(action => {
				return (
					action.key === 'close_job' ||
					action.key === 'cancel_job' ||
					action.key === 'put_on_hold' ||
					action.key === 'details'
				);
			});
		} else if (status === 'Published - Expired') {
			// close, cancel, open, details
			filteredActions = this.actions.filter(action => {
				return action.key === 'cancel_job' || action.key === 're_open_job' || action.key === 'details';
			});
		} else if (status === 'Published - On Hold') {
			// cancel, open, details
			filteredActions = this.actions.filter(action => {
				return action.key === 'cancel_job' || action.key === 're_open_job' || action.key === 'details';
			});
		} else if (status === 'Published - Cancelled') {
			// details
			filteredActions = this.actions.filter(action => {
				return action.key === 'details';
			});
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
