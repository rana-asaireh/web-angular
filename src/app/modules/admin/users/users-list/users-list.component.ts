import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User, FilterStatusOptions, Role } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES, getPaginationInitials, INPUT_BUILDER_TYPES } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit {
	usersList: UsersList = { page: 0, limit: 0, totalDocs: 0 };
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loading = false;
	pagination: Pagination = getPaginationInitials();
	searchLoading = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	searchQuery = {
		query: '',
		status: FilterStatusOptions.ACTIVE,
	};
	loaded = false;
	noResultsFound = false;
	form: FormGroup = new FormGroup({});
	extraFilters: DynamicInput[] = [
		{
			key: 'roles',
			placeholder: 'settings.admin.users.role',
			label: '',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {},
			config: {
				hideTopLabel: true,
				multiple: true,
			},
			options: [],
		},
		{
			key: 'org_structures',
			placeholder: 'settings.admin.users.org_structure',
			label: '',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {},
			config: {
				hideTopLabel: true,
				multiple: true,
			},
			options: [],
		},
	];

	constructor(
		private usersService: UsersService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}
	ngOnInit(): void {
		const routerStatus = this.route.snapshot.queryParamMap.get('status');
		const routerAction = this.route.snapshot.queryParamMap.get('action');
		if (routerStatus && routerAction) {
			this.alertMessage = `settings.admin.users.create.${routerAction}`;
		}

		this.loading = true;
		this.usersService.getUsersList({ page: 1 }).subscribe(
			(res: UsersList) => {
				this.loaded = true;
				this.loading = false;
				this.usersList = res;
				this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
				this.setPagination(res.page, res.totalDocs, res.limit);
			},
			() => {
				this.loading = false;
				this.loaded = true;
			},
		);

		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_DELETE);
	}

	deleteModal(user: User, isRestore: boolean): void {
		const name = user.first_name + ' ' + user.last_name;
		const modal = this.modalService.open(ModalComponent, { centered: true });
		if (user.deleted) {
			modal.componentInstance.body = this.translateService.instant('settings.admin.users.restore_user_text', {
				user: name,
			});
		} else {
			modal.componentInstance.body = this.translateService.instant('settings.admin.users.delete_user_text', {
				user: name,
			});
		}

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.usersService.deleteUser(user._id, user.deleted).subscribe(
						() => {
							if (isRestore) {
								this.alertMessage = this.translateService.instant(
									'settings.admin.users.restored_user_success_body',
									{ user: name },
								);
							} else {
								this.alertMessage = this.translateService.instant(
									'settings.admin.users.deleted_user_success_body',
									{ user: name },
								);
							}
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.alertMessage = error.error?.errors[0]?.msg;
						},
						() => {
							// set search bar filter to active
							this.form.controls.filter.setValue('active');
							this.usersService.getUsersList({ page: 1 }).subscribe((res: UsersList) => {
								this.setPagination(1, res.totalDocs, res.limit);
								this.usersList = res;
							});
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.usersService
			.getUsersList({
				page: event,
				...(this.searchQuery.query && { name: this.searchQuery.query }),
				email: this.searchQuery.query,
				status: this.searchQuery.status,
			})
			.subscribe((res: UsersList) => {
				this.usersList = res;
				this.loading = false;
			});
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.searchLoading = true;
		this.usersService
			.getUsersList({
				...($event.query && { name: $event.query, email: $event.query }),
				...($event.filter && { status: $event.filter }),
			})
			.subscribe((res: UsersList) => {
				this.setPagination(1, res.totalDocs, res.limit);
				this.usersList = res;
				this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
				this.searchLoading = false;
			});
	}

	showFixedRoleDescription(role: Role): void {
		const currentLang = this.translateService.currentLang.toUpperCase();
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.header = this.translateService.instant('settings.roles.description');
		modal.componentInstance.body = role.translations?.[currentLang]?.description;
		modal.result.then(
			() => {},
			() => {},
		);
	}
}
