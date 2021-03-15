import { Component, OnInit } from '@angular/core';
import { PermissionsService } from '../../../services/permissions.service';

@Component({
	selector: 'hyr-applicant-actions-list',
	templateUrl: './applicant-actions-list.component.html',
	styleUrls: ['./applicant-actions-list.component.scss'],
})
export class ApplicantActionsListComponent implements OnInit {
	constructor(private permissionsService: PermissionsService) {}

	actionsList = [
		{ icon: 'videocam', title: '', action: 'video', isAllowed: this.permissionsService.isAllowedAction() },
		{ icon: 'filter_alt', title: '', action: 'shortlist', isAllowed: this.permissionsService.isAllowedAction() },
		{ icon: 'highlight_off', title: '', action: 'reject', isAllowed: this.permissionsService.isAllowedAction() },
		{ icon: 'fact_check', title: '', action: 'shortToJob', isAllowed: this.permissionsService.isAllowedAction() },
		{ icon: 'attach_file', title: '', action: '', isAllowed: this.permissionsService.isAllowedAction() },
		{
			icon: 'people_alt',
			title: '',
			action: 'shareToHiringManager',
			isAllowed: this.permissionsService.isAllowedAction(),
		},
		{
			icon: 'local_offer',
			title: '',
			action: 'shareToHiringManager',
			isAllowed: this.permissionsService.isAllowedAction(),
		},
		{
			icon: 'stars',
			title: '',
			action: 'shareToHiringManager',
			isAllowed: this.permissionsService.isAllowedAction(),
		},
		{
			icon: 'format_align_justify',
			title: '',
			action: 'history',
			isAllowed: this.permissionsService.isAllowedAction(),
		},
		{
			icon: 'move_to_inbox',
			title: '',
			action: 'addToFolder',
			isAllowed: this.permissionsService.isAllowedAction(),
		},
	];

	actionsMethods = {
		video: () => this.showVideoModal(),
		shortlist: () => this.showShortListModal(),
		reject: () => this.showRejectModal(),
		shortToJob: () => this.showShortToJobModal(),
		shareToHiringManager: () => this.showShareToHiringManagerModal(),
		createTag: () => this.showCreateTagModal(),
		rate: () => this.showRateModal(),
		history: () => this.showHistoryModal(),
		addToFolder: () => this.showAddToFolderModal(),
	};

	ngOnInit(): void {}

	performAction(action: string): void {
		this.actionsMethods[action]();
	}

	showVideoModal(): void {}
	showShortListModal(): void {}
	showRejectModal(): void {}
	showShortToJobModal(): void {}
	showShareToHiringManagerModal(): void {}
	showCreateTagModal(): void {}
	showRateModal(): void {}
	showHistoryModal(): void {}
	showAddToFolderModal(): void {}
}
