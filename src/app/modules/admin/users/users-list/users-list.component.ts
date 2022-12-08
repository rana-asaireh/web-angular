import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User, FilterStatusOptions, Role, UserFilterOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Pagination } from '@shared/models/pagination.model';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ToastService } from '@shared/services/toast/toast.service';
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
	searchQuery: UserFilterOptions = {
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
	currentLang!: string;
	constructor(
		private usersService: UsersService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private orgStructureService: OrgStructureService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		const routerStatus = this.route.snapshot.queryParamMap.get('status');
		const routerAction = this.route.snapshot.queryParamMap.get('action');
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.searchQuery.name = queryParams?.query;

		if (routerStatus && routerAction) {
			this.alertMessage = `settings.admin.users.create.${routerAction}`;
		}
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (pageNum !== this.pagination.page) {
				this.pagination.page = pageNum;
			}
			this.loadUsers();
		});
		this.initFilters();
		this.initRoles();
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	loadUsers(): void {
		this.loading = true;
		this.usersService.getUsersList({ page: this.pagination.page, ...this.searchQuery }).subscribe(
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
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ADMINS_DELETE);
	}

	initFilters(): void {
		const userLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		combineLatest([this.usersService.getRolesList(), this.orgStructureService.getAll()]).subscribe(
			([roles, orgStructures]) => {
				this.extraFilters[0] = {
					...this.extraFilters[0],
					options: roles.docs?.map((role: Role) => {
						return {
							_id: role._id,
							option: role.translations?.[userLanguage]?.name,
							label: role.translations?.[userLanguage]?.name,
						};
					}),
				};

				this.extraFilters[1] = {
					...this.extraFilters[1],
					options: orgStructures.docs?.map((orgStructure: OrgStructure) => {
						return {
							_id: orgStructure._id,
							option: orgStructure.name,
							label: orgStructure.name,
						};
					}),
				};
			},
		);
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
							this.toastService.show(
								this.translateService.instant(
									isRestore ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {
							this.loading = false;
						},
						() => {
							// set search bar filter to active
							this.usersService
								.getUsersList({ page: 1, status: this.searchQuery.status })
								.subscribe((res: UsersList) => {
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
		this.searchQuery.page = this.pagination.page;
		this.loadUsers();
	}

	submitSearch($event: any): void {
		this.searchQuery = {
			page: 1,
			name: $event.query,
			email: $event.query,
			status: $event.filter,
			...$event,
		};
		this.loadUsers();
	}

	showFixedRoleDescription(role: Role): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.header = this.translateService.instant('settings.roles.description');
		modal.componentInstance.body = role.translations?.[this.currentLang]?.description;
		modal.result.then(
			() => {},
			() => {},
		);
	}

	orgStructureSearch($event: any): void {
		if ($event.input.key === 'org_structures') {
			const term = $event.data.term || '';
			this.orgStructureService.getAll({ name: term }).subscribe((data: OrgStructureDocs) => {
				$event.input.options = data.docs.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: orgStructure.name,
					};
				});
			});
		}
	}
}
