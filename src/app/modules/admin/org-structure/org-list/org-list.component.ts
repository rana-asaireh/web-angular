import { Component, OnInit } from '@angular/core';
import { OrgStructureService } from '../service/org-structure.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginateService } from '@shared/components/pagination/paginate.service';

@Component({
	selector: 'hyr-organizations-list',
	templateUrl: './org-list.component.html',
	styleUrls: ['./org-list.component.scss'],
})
export class OrgListComponent implements OnInit {
	organizationList: OrgStructureDocs | null = null;
	searchFilter: any = {
		query: '',
		filter: FilterStatusOptions.ACTIVE,
	};
	loading = false;
	canCreate = false;
	canUpdateUnit = false;
	canDelete = false;
	noResultsFound = false;

	constructor(
		private orgStructureService: OrgStructureService,
		private currentUserService: CurrentUserService,
		private router: Router,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchFilter = {
				filter: queryParams?.filter || FilterStatusOptions.ACTIVE,
				query: queryParams?.query || '',
			};
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			// get org list
			this.getAllList();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canUpdateUnit = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_DELETE);
	}

	getAllList(): any {
		this.orgStructureService
			.getAll({
				name: this.searchFilter.query,
				status: this.searchFilter.filter,
				page: this.paginateService.pagination.page,
				sort: 'createdAt:desc',
			})
			.subscribe(
				data => {
					this.organizationList = data;
					this.noResultsFound = !this.organizationList.docs.length;
					this.paginateService.setPagination(
						this.paginateService.pagination.page,
						data.totalDocs,
						data.limit,
					);
				},
				() => {},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/org-structure/units/${id}`]);
	}

	submitSearch({ query, filter }: any): void {
		this.loading = true;
		this.searchFilter.query = query;
		this.searchFilter.filter = filter;
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
	}

	deleteModal(orgItem: OrgStructure): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			!orgItem.deleted ? 'settings.delete_value_modal_text' : 'settings.restore_value_modal_text',
			{
				value: orgItem.name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.orgStructureService.delete(orgItem).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									orgItem.deleted
										? 'settings.restore_value_success'
										: 'settings.delete_value_success',
									{ value: orgItem.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {
							this.loading = false;
						},
						() => {
							this.getAllList();
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
