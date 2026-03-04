import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserGroupModalComponent } from '../user-group-modal/user-group-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilterStatusOptions, UserGroup, UserGroupList } from '@shared/models/user.model';
import { UserGroupService } from '../user-group.service';
import { ActivatedRoute, ParamMap, Params } from '@angular/router';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { usersGroupSchema } from '@modules/v2/search/schemas/user-group-schema';
import { FormGroup } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-users-group-list',
	templateUrl: './users-group-list.component.html',
	styleUrls: ['./users-group-list.component.scss'],
})
export class UsersGroupListComponent implements OnInit {
	searchInputValue = '';
	usersGroupSchema = usersGroupSchema;
	canCreate = true;
	canEdit = true;
	canDelete = true;
	isLoading = false;
	groupsList!: UserGroupList;
	selectedFilter = FilterStatusOptions.ACTIVE;
	queryParams: Params = {};

	constructor(
		private modalService: NgbModal,
		private usersGroupService: UserGroupService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getPermissions();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.queryParams = this.route.snapshot.queryParams;
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.selectedFilter = (params?.get('filter') as FilterStatusOptions) || FilterStatusOptions.ACTIVE;
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadGroups();
		});
	}

	getPermissions(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.USER_GROUP_CREATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.USER_GROUP_DELETE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.USER_GROUP_UPDATE);
	}

	loadGroups(): void {
		this.isLoading = true;
		const params = {
			name: this.searchInputValue || '',
			page: this.paginationService.pagination.page,
			status: this.selectedFilter,
			...this.queryParams,
		};
		this.usersGroupService
			.getUserGroups(params)
			.subscribe({
				next: data => {
					this.groupsList = data;
					this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
				},
			})
			?.add(() => {
				this.isLoading = false;
			});
	}

	changePage({ page }: { page: number }): void {
		this.paginationService.changePage(page);
	}

	openUserGroupModal({ userGroup }: { userGroup?: UserGroup } = {}): void {
		const modalRef = this.modalService.open(UserGroupModalComponent);
		if (userGroup) {
			modalRef.componentInstance.group = userGroup;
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

	onDeleteUserGroup({ userGroup }: { userGroup: UserGroup }): void {
		const modal = this.modalService.open(ModalComponent);
		const groupDeleted = userGroup.deleted;
		modal.componentInstance.body = this.translateService.instant(
			groupDeleted
				? 'settings.admin.users_group.restore_group_text_confirm'
				: 'settings.admin.users_group.delete_group_text_confirm',
			{ group: userGroup.name },
		);
		modal.componentInstance.header = groupDeleted
			? 'settings.dropdown_values.restore'
			: 'settings.dropdown_values.delete';
		modal.result
			.then(result => {
				if (result) {
					this.usersGroupService
						.deleteUserGroup({ groupId: userGroup._id, deleted: userGroup.deleted })
						.subscribe({
							next: () => {
								this.toastService.showToastMessage({
									message: this.translateService.instant(
										groupDeleted
											? 'settings.restore_value_success'
											: 'settings.delete_value_success',
										{
											value: userGroup.name,
										},
									),
								});
								this.loadGroups();
							},
						});
				}
			})
			.catch(() => {})
			.finally(() => {
				this.isLoading = false;
			});
	}

	reset({ formGroup }: { formGroup: FormGroup }): void {
		formGroup.reset();
		this.filtersV2Service.resetFilters(formGroup);
	}
}
