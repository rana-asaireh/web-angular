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
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-roles-list',
	templateUrl: './roles-list.component.html',
	styleUrls: ['./roles-list.component.scss'],
})
export class RolesListComponent implements OnInit {
	roles: Roles = { docs: [], totalDocs: 0, limit: 0 };
	loading = false;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	loaded = false;
	canCreate = false;
	canEdit = false;
	canDelete = false;

	constructor(
		private rolesService: RolesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query;

		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getRoles();
		});
		this.initRoles();
	}

	getRoles(): void {
		this.rolesService
			.get({ page: this.filtersV2Service.pagination.page, status: this.searchQuery.status })
			.subscribe(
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
					this.filtersV2Service.setPagination(1, roles.totalDocs, roles.limit);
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

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.location.go(this.router.url);
		this.loading = true;
		this.searchQuery.name = $event.query;
		this.searchQuery.status = $event.filter;
		this.changePage(1);
	}
	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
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
									this.filtersV2Service.setPagination(1, res.totalDocs, res.limit);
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
}
