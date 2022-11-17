import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Item } from '@shared/models/dropdown-values.model';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions, Role, Roles } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RolesService } from '../services/roles.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-roles-list',
	templateUrl: './roles-list.component.html',
	styleUrls: ['./roles-list.component.scss'],
})
export class RolesListComponent implements OnInit {
	formGroup = new FormGroup({});
	roles: Roles = { docs: [], totalDocs: 0, limit: 0 };
	loading = false;
	pagination: Pagination = getPaginationInitials();
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	loaded = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	status: DynamicInput = {
		key: 'status',
		label: 'settings.admin.status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: Object.entries(FilterStatusOptions).map(([key, value]) => {
			return {
				_id: key,
				option: value,
			};
		}),
		value: FilterStatusOptions.ACTIVE,
		config: {
			hideTopLabel: true,
		},
	};
	constructor(
		private rolesService: RolesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.status.answer = [FilterStatusOptions.ACTIVE];
		this.activatedRoute.queryParams.subscribe(params => {
			const status = params.status;
			const term = params.term;
			if (status) {
				this.status.answer = [status];
			}
			this.rolesService.get({ status, name: term }).subscribe(
				roles => {
					this.loaded = true;
					this.roles.docs = roles.docs.map((role: Item) => {
						return role.fixed
							? role
							: {
									...role,
									name:
										role?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]
											?.name || role.name,
							  };
					});
					this.setPagination(1, roles.totalDocs, roles.limit);
					this.sort();
				},
				() => {
					this.loaded = true;
				},
			);
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ROLES_DELETE);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.rolesService.get({ page: event, ...this.searchQuery }).subscribe((res: Roles) => {
			this.roles = res;
			this.loading = false;
		});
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
									this.setPagination(1, res.totalDocs, res.limit);
									this.roles = res;
								});
							this.loading = false;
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
	dropdownChanged($event: any): void {
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { ...this.activatedRoute.snapshot.queryParams, [$event.input.key]: $event.event.id },
			replaceUrl: true,
		});
	}
}
