import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserGroupCreateModalComponent } from '../user-group-create-modal/user-group-create-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { UserGroup } from '@shared/models/user.model';
import { UserGroupService } from '../user-group.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JOB_POST_GENERAL } from '@shared/constants/general';

@Component({
	selector: 'hyr-users-group-list',
	templateUrl: './users-group-list.component.html',
	styleUrls: ['./users-group-list.component.scss'],
})
export class UsersGroupListComponent implements OnInit {
	searchInputValue = '';
	groupsSchema: FiltersSchema[] = [];
	websiteSettings!: WebsiteSettings;
	canCreate = true;
	noResultsFound = false;
	isLoading = false;
	groupsList: UserGroup[] = [];

	constructor(
		private modalService: NgbModal,
		private usersGroupService: UserGroupService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
		this.getGroupsSchema();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.loadGroups();
		});
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	loadGroups(): void {
		this.isLoading = true;
		this.usersGroupService
			.getUserGroups({
				name: this.searchInputValue || '',
			})
			.subscribe({
				next: groups => {
					this.groupsList = groups;
					this.noResultsFound = !groups.length;
					this.isLoading = false;
				},
				error: error => {
					console.error('Error loading groups:', error);
					this.isLoading = false;
				},
			});
	}

	// TODO: Implement the logic to open the modal for creating or editing a group
	openGroupModal({ group }: { group?: UserGroup }): void {
		if (group) {
			alert('Edit group: ' + group.name);
		} else {
			alert('Create New Group');
		}
	}

	deleteModal({ group }: { group: UserGroup }): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.admin.users_group.delete_group_text_confirm',
			{
				group: group.name,
			},
		);
		modal.componentInstance.header = 'settings.dropdown_values.delete';

		modal.result
			.then(result => {
				if (result) {
					this.usersGroupService.deleteUserGroup({ groupId: group._id }).subscribe({
						next: () => {
							this.toastService.show(
								this.translateService.instant('settings.delete_value_success', {
									value: group.name,
								}),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
							this.loadGroups();
						},
						error: () => {
							this.toastService.show(
								this.translateService.instant('settings.delete_value_error', {
									value: group.name,
								}),
								{ classname: 'bg-danger text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
					});
				}
			})
			.catch(() => {})
			.finally(() => {
				this.isLoading = false;
			});
	}

	reset(): void {
		this.searchInputValue = '';
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { [JOB_POST_GENERAL.TERM]: null },
			queryParamsHandling: 'merge',
		});
	}

	getGroupsSchema(): void {
		this.groupsSchema = [
			{
				key: 'search',
				label: 'settings.admin.users_group.search',
				filter_inputs: [
					{
						key: 'search',
						label: 'settings.admin.users_group.search',
						type: 'text-input',
						placeholder: 'settings.admin.users_group.search_placeholder',
						config: {
							isSearchable: true,
						},
					},
					{
						key: 'create',
						label: 'settings.admin.users_group.create_new',
						type: 'button',
						config: {
							asButton: true,
						},
					},
				],
			},
		];
	}

	openUserGroupModal(): void {
		const modalRef = this.modalService.open(UserGroupCreateModalComponent);
		modalRef.result.then(
			result => {
				if (result) {
					this.loadGroups();
				}
			},
			() => {},
		);
	}
}
