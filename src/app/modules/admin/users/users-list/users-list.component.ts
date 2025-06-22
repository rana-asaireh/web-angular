import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User, FilterStatusOptions } from '@shared/models/user.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { UserModalComponent } from '../user-modal/user-modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { getUsersSchema } from '@v2/search/schemas/users-schema';
import { DelegateUserRoleFormModalComponent } from '@v2/delegation/components/delegate-user-role-form-modal/delegate-user-role-form-modal.component';
import { ImportUsersModalComponent } from '../import-users-modal/import-users-modal.component';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit {
	usersList!: UsersList;
	websiteSettings!: WebsiteSettings;
	searchLoading = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	isLoading = false;
	noResultsFound = false;
	usersSchema: FiltersSchema[] = [];
	currentLang!: string;
	searchInputValue = '';
	isGrantedUsersListType = false;
	filterOptions = [
		{ id: 0, key: 'active', value: 'active' },
		{ id: 1, key: 'inactive', value: 'inactive' },
	];

	constructor(
		private usersService: UsersService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		public paginationService: PaginationService,
		private websiteSettingsService: WebsiteSettingsService,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.getIsGrantedUsersListType();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.loadUsers();
		});
		this.initRoles();
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	getIsGrantedUsersListType(): void {
		this.isGrantedUsersListType = this.route.snapshot.data.isGrantedUsersListType;
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_DELETE);
	}

	loadUsers(): void {
		this.isLoading = true;
		this.usersService
			.getUsersList({
				page: this.paginationService.pagination.page,
				name: this.route.snapshot.queryParams.term || '',
				email: this.route.snapshot.queryParams.term || '',
				...this.route.snapshot.queryParams,
				...(this.isGrantedUsersListType && { is_delegated: true }),
			})
			.subscribe(
				(res: UsersList) => {
					this.usersList = res;
					const currentUserId = this.currentUserService.getUserData().user?._id;
					this.usersList.docs?.forEach((user: User) => {
						user.fixed_user = user.fixed_user || user._id === currentUserId;
					});
					this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
					this.paginationService.setPagination(res.page, res.totalDocs, res.limit);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	openUserModal(user?: User): void {
		let modalReference!: NgbModalRef;
		if (this.isGrantedUsersListType) {
			modalReference = this.modalService.open(DelegateUserRoleFormModalComponent);
			modalReference.componentInstance.userData = user;
		} else {
			modalReference = this.modalService.open(UserModalComponent);
			modalReference.componentInstance.websiteSettings = this.websiteSettings;
			if (user) {
				modalReference.componentInstance.userId = user._id;
			}
		}
		modalReference.componentInstance.isGrantedUsersListType = this.isGrantedUsersListType;
		modalReference.result.then(
			isOnSubmitSuccess => {
				if (isOnSubmitSuccess) {
					this.loadUsers();
				}
			},
			() => {},
		);
	}

	deleteModal(user: User): void {
		const name = user.first_name + ' ' + user.last_name;
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = user.deleted
			? this.translateService.instant('settings.admin.users.restore_user_text_confirm', {
					user: name,
			  })
			: this.translateService.instant('settings.admin.users.delete_user_text_confirm', {
					user: name,
			  });

		modal.componentInstance.header = user.deleted
			? 'settings.dropdown_values.restore'
			: 'settings.dropdown_values.delete';

		modal.result
			.then(result => {
				if (result) {
					this.usersService.deleteUser(user._id, user.deleted).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									user.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {},
						() => {
							this.loadUsers();
							this.isLoading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadUsers();
		}
	}

	exportExcel(): void {
		const params = this.route.snapshot.queryParams;
		this.usersService
			.exportExcelAdmins(
				objectWithoutNullableDataV2({
					...this.route.snapshot.queryParams,
					status: params?.status || FilterStatusOptions.ACTIVE,
				}),
			)
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('others.export_to_excel_message'), {
					classname: 'bg-success text-light',
				});
			});
	}

	getUsersSchema(): void {
		this.usersSchema = getUsersSchema({ isGrantedUsersListType: this.isGrantedUsersListType });
	}

	openImportUsersModal(): void {
		const modalReference = this.modalService.open(ImportUsersModalComponent);
		modalReference.componentInstance.isGrantedUsersListType = this.isGrantedUsersListType;
		modalReference.result.then(
			isOnSubmitSuccess => {
				if (isOnSubmitSuccess) {
					this.loadUsers();
				}
			},
			() => {},
		);
	}

	downloadUsersTemplate(): void {
		this.usersService.getUsersTemplate().subscribe((fileData: { file_key: string }) => {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', fileData.file_key), fileData.file_key);
		});
	}
}
