import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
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
	roles!: Roles;
	isLoading = false;
	searchQuery: any = {
		status: FilterStatusOptions.ACTIVE,
	};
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
		this.isLoading = true;
		this.rolesService
			.get({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status || FilterStatusOptions.ACTIVE,
				name: this.searchQuery.name || '',
			})
			.subscribe(
				roles => {
					this.isLoading = true;
					this.roles = {
						...roles,
						docs: roles.docs.map((role: Role) => {
							return {
								...role,
								name:
									((role.is_super || role.fixed) &&
										role?.translations?.[this.currentUserService.getCurrentLanguage().toUpperCase()]
											?.name) ||
									role.name,
							};
						}),
					};
					this.paginationService.setPagination(roles.page, roles.totalDocs, roles.limit);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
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
	}

	onDelete(role: Role): void {
		this.deleteModal(role);
	}

	deleteModal(role: Role): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const alertText = role.deleted
			? 'settings.admin.roles.restore_text_confirm'
			: 'settings.admin.roles.delete_text_confirm';
		modal.componentInstance.body = this.translateService.instant(alertText, {
			role: role.name,
		});
		modal.componentInstance.header = role.deleted
			? 'settings.dropdown_values.restore'
			: 'settings.dropdown_values.delete';
		modal.result
			.then(result => {
				if (result) {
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
						() => {},
						() => {
							this.getRoles();
							scrollTo();
							this.isLoading = false;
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
}
