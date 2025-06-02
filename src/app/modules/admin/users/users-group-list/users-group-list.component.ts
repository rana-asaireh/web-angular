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
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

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
	canEdit = true;
	canDelete = true;
	noResultsFound = false;
	isLoading = false;
	groupsList: UserGroup[] = [];
	totalGroups = 0;
	isGrantedUsersListType = false;
	filterOptions = [
		{ id: 0, key: 'active', value: 'active' },
		{ id: 1, key: 'inactive', value: 'inactive' },
	];

	constructor(
		private modalService: NgbModal,
		private usersGroupService: UserGroupService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private route: ActivatedRoute,
		private router: Router,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.getGroupsSchema();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadGroups();
		});
	}

	loadGroups(): void {
		this.isLoading = true;
		const params = {
			name: this.searchInputValue || '',
			page: this.paginationService.pagination.page,
			pageSize: this.paginationService.pagination.pageSize,
		};
		this.usersGroupService.getUserGroups(params).subscribe({
			next: response => {
				this.groupsList = response.docs;
				this.totalGroups = response.totalDocs;
				this.noResultsFound = !response.docs.length;
				this.paginationService.setPagination(response.page, response.totalDocs, response.limit);
				this.isLoading = false;
			},
			error: () => {
				this.isLoading = false;
			},
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	openUserGroupModal(group?: UserGroup): void {
		const modalRef = this.modalService.open(UserGroupCreateModalComponent);
		if (group) {
			modalRef.componentInstance.group = group;
		}
		modalRef.result.then(
			result => {
				if (result) {
					this.loadGroups();
				}
			},
			() => {},
		);
	}

	deleteModal({ group }: { group: UserGroup }): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.admin.users_group.delete_group_text_confirm',
			{ group: group.name },
		);
		modal.componentInstance.header = 'settings.dropdown_values.delete';
		modal.result
			.then(result => {
				if (result) {
					this.usersGroupService.deleteUserGroup({ groupId: group._id }).subscribe({
						next: () => {
							this.toastService.show(
								this.translateService.instant('settings.delete_value_success', { value: group.name }),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
							this.loadGroups();
						},
						error: () => {
							this.toastService.show(
								this.translateService.instant('settings.delete_value_error', { value: group.name }),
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

	getGroupsSchema(): void {
		this.groupsSchema = [
			{
				key: 'groups',
				label: 'groups',
				filter_inputs: [
					{
						config: {
							checkboxListClasses: 'flex-column filter-style-wrapper',
							cachedOptions: [],
							hideTopLabel: true,
							multiple: true,
						},
						schemaConfig: {
							scrollToEndEnabled: true,
						},
						key: 'roles',
						label: 'role',
						dataSource: 'userRole',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						answer: [],
					},
				],
			},
		];
	}

	reset(): void {
		this.searchInputValue = '';
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				[JOB_POST_GENERAL.TERM]: null,
				page: 1,
			},
			queryParamsHandling: 'merge',
		});
	}
}
