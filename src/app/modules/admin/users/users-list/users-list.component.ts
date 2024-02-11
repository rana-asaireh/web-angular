import { Component, OnInit, ViewChild } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { UserModalComponent } from '../user-modal/user-modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { usersSchema } from '@v2/search/schemas/users-schema';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit {
	@ViewChild('usersFilterBuilder') usersFilterBuilder!: SearchSchemaBuilderComponent;
	usersList!: UsersList;
	websiteSettings!: WebsiteSettings;
	searchLoading = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	isLoading = false;
	noResultsFound = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	usersSchema = usersSchema;
	currentLang!: string;
	searchInputValue = '';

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
		this.getWebsiteSettings();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.loadUsers();
		});
		this.initRoles();
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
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
		const modalReference = this.modalService.open(UserModalComponent);
		if (user) {
			modalReference.componentInstance.userId = user._id;
		}
		modalReference.result.then(({ isOnSubmitSuccess }) => {
			if (isOnSubmitSuccess) {
				this.loadUsers();
			}
		});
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

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.usersFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadUsers();
		}
	}
}
