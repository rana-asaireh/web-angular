import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User, FilterStatusOptions, Role, UserFilterOptions, Roles } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap, Params } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { isNotNullable } from '@shared/utilities/object';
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
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		const routerStatus = this.route.snapshot.queryParamMap.get('status');
		const routerAction = this.route.snapshot.queryParamMap.get('action');

		if (routerStatus && routerAction) {
			this.alertMessage = `settings.admin.users.create.${routerAction}`;
		}
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter,
				name: queryParams?.query || '',
				email: queryParams?.query || '',
			};
			this.setExtraFiltersValues(queryParams);
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadUsers();
		});
		this.initRoles();
		this.initFilters(this.route.snapshot.queryParams);
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	setExtraFiltersValues(param: Params): void {
		if (param?.roles) {
			this.searchQuery = { ...this.searchQuery, roles: param?.roles };
			this.extraFilters[0].answer = Array.isArray(param?.roles) ? param?.roles : [param?.roles];
		}
		if (param?.org_structures) {
			this.searchQuery = { ...this.searchQuery, org_structures: param?.org_structures };
			this.extraFilters[1].answer = Array.isArray(param?.org_structures)
				? param?.org_structures
				: [param?.org_structures];
		}
	}

	loadUsers(): void {
		this.loading = true;
		this.usersService.getUsersList({ page: this.paginationService.pagination.page, ...this.searchQuery }).subscribe(
			(res: UsersList) => {
				this.loaded = true;
				this.loading = false;
				this.usersList = res;
				this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
				this.paginationService.setPagination(res.page, res.totalDocs, res.limit);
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

	initFilters(param?: Params): void {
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
			_ => {
				// Handle errors from either observable
			},
			() => {
				// Add new record after combineLatest has finished adding
				if (param?.roles) {
					const rolesParams = typeof param?.roles === 'string' ? [param?.roles] : param?.roles;
					rolesParams?.map((role: string) => {
						if (!this.extraFilters[0].options?.find(option => option?._id === role)) {
							this.usersService.getRole(role).subscribe(data => {
								this.extraFilters[0].options?.push({
									_id: data?._id,
									option: data?.name,
									label: data?.name,
								});
								this.extraFilters[0] = { ...this.extraFilters[0] };
							});
						}
					});
				}
				if (param?.org_structures) {
					const orgParams =
						typeof param?.org_structures === 'string' ? [param?.org_structures] : param?.org_structures;
					orgParams?.map((org: string) => {
						if (!this.extraFilters[1].options?.find(option => option?._id === org)) {
							this.orgStructureService.getItem(org).subscribe(data => {
								this.extraFilters[1].options?.push({
									_id: data?._id,
									option: data?.name,
									label: data?.name,
								});
								this.extraFilters[1] = { ...this.extraFilters[1] };
							});
						}
					});
				}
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
									this.paginationService.setPagination(
										this.paginationService.pagination.page,
										res.totalDocs,
										res.limit,
									);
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

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.searchQuery.page = this.paginationService.pagination.page;
		this.paginationService.updateURL();
	}

	submitSearch($event: any): void {
		let eventParam: any;
		this.extraFilters.forEach(item => {
			if ($event?.[item.key]) {
				eventParam = { ...eventParam, [item.key]: $event?.[item.key] };
			}
		});
		this.searchQuery = {
			...this.searchQuery,
			...eventParam,
			query: $event?.query,
			filter: $event?.filter,
		};
		Object.keys(this.searchQuery).forEach(param => {
			if (!isNotNullable(this.searchQuery[param])) {
				delete this.searchQuery[param];
			}
		});
		this.filtersV2Service.submitSearchBar(this.searchQuery as any);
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
		const term = $event.data.term || '';
		if ($event.input.key === 'org_structures') {
			this.orgStructureService.getAll({ name: term }).subscribe((data: OrgStructureDocs) => {
				$event.input.options = data?.docs?.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure?._id,
						value: orgStructure?.name,
					};
				});
			});
		} else if ($event.input.key === 'roles') {
			this.usersService.getRolesList(term).subscribe((data: Roles) => {
				$event.input.options = data?.docs?.map((role: Role, index: number) => {
					return {
						id: index,
						key: role?._id,
						value: role?.translations
							? role?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]?.name
							: role?.name,
					};
				});
			});
		}
	}
}
