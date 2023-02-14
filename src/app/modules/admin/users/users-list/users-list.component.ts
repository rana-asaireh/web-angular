import { Component, OnInit } from '@angular/core';
import { UsersService } from '../services/users.service';
import { UsersList, User, FilterStatusOptions, Role, UserFilterOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { UserModalComponent } from '../user-modal/user-modal.component';
@Component({
	selector: 'hyr-users-list',
	templateUrl: './users-list.component.html',
	styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit {
	usersList: UsersList = { page: 0, limit: 0, totalDocs: 0 };
	searchLoading = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	searchQuery: UserFilterOptions = {
		status: FilterStatusOptions.ACTIVE,
	};
	isLoading = false;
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
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter,
				name: queryParams?.term || '',
				email: queryParams?.term || '',
			};
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadUsers();
		});
		this.initFilters();
		this.initRoles();
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	loadUsers(): void {
		this.isLoading = true;
		this.usersService.getUsersList({ page: this.paginationService.pagination.page, ...this.searchQuery }).subscribe(
			(res: UsersList) => {
				this.usersList = res;
				this.noResultsFound = !!(this.usersList.docs && !this.usersList.docs.length);
				this.paginationService.setPagination(res.page, res.totalDocs, res.limit);
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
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

	deleteModal(user: User): void {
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
					this.isLoading = true;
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
						() => {
							this.isLoading = false;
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
							this.isLoading = false;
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
		const modal = this.modalService.open(ModalComponent, { centered: true });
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

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}

	openUserModal(user?: User): void {
		const modalReference = this.modalService.open(UserModalComponent);
		if (user) {
			modalReference.componentInstance.userId = user._id;
		}
	}
}
