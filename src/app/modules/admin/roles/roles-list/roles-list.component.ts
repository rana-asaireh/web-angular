import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Item } from '@shared/models/dropdown-values.model';
import { FilterStatusOptions, Role, Roles } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RolesService } from '../services/roles.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
import { scrollTo } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-roles-list',
	templateUrl: './roles-list.component.html',
	styleUrls: ['./roles-list.component.scss'],
})
export class RolesListComponent implements OnInit {
	formGroup = new FormGroup({});
	roles: Roles = { docs: [], totalDocs: 0, limit: 0 };
	loading = false;
	searchQuery: any = {
		status: FilterStatusOptions.ACTIVE,
	};
	loaded = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	searchInputValue = '';

	constructor(
		private rolesService: RolesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getRoles();
		});
		this.initRoles();
	}

	getRoles(): void {
		this.rolesService
			.get({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name,
			})
			.subscribe(
				roles => {
					this.loaded = true;
					this.loading = false;
					this.roles.docs = roles.docs.map((role: Item) => {
						return {
							...role,
							name:
								role?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]
									?.name || role.name,
						};
					});
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						roles.totalDocs,
						roles.limit,
					);
					this.sort();
				},
				() => {
					this.loaded = true;
				},
			);
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_DELETE);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
		this.loading = true;
	}
	onDelete(role: Role): void {
		this.deleteModal(role);
	}
	deleteModal(role: Role): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const alertText = role.deleted ? 'settings.admin.roles.restore_text' : 'settings.admin.roles.delete_text';
		modal.componentInstance.body = this.translateService.instant(alertText, {
			role: role.name,
		});

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.rolesService.delete(role).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									role.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: role.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {
							this.loading = false;
						},
						() => {
							this.rolesService
								.get({ page: 1, status: this.searchQuery.status })
								.subscribe((res: Roles) => {
									this.paginationService.setPagination(1, res.totalDocs, res.limit);
									this.roles = res;
								});
							this.loading = false;
							scrollTo();
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
	onEdit(id: string): void {
		this.router.navigate([`/admin/roles/update/${id}`]);
	}
	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.searchQuery = { ...this.searchQuery };
		this.formGroup.reset();
		this.router.navigate([], { queryParams: {} });
		this.formGroup.patchValue({ status: FilterStatusOptions.ACTIVE });
	}
	sort(): void {
		this.roles.docs = [
			...this.roles.docs.filter(role => role.fixed),
			...this.roles.docs.filter(role => !role.fixed),
		];
	}
}
