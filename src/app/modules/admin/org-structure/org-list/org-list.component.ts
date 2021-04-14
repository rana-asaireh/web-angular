import { Component, OnInit } from '@angular/core';
import { OrgStructureService } from '../service/org-structure.service';
import { Pagination } from '@shared/models/pagination.model';
import { ADMIN_ROLES, getPaginationInitials } from '@shared/constants';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-organizations-list',
	templateUrl: './org-list.component.html',
	styleUrls: ['./org-list.component.scss'],
})
export class OrgListComponent implements OnInit {
	organizationList: OrgStructureDocs | null = null;
	pagination: Pagination = getPaginationInitials();
	searchFilter: any = {
		query: '',
		filter: 'Active',
	};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loading = false;
	canCreate = false;
	canUpdateUnit = false;
	canPreview = false;
	canDelete = false;
	noResultsFound = false;

	constructor(
		private orgStructureService: OrgStructureService,
		private currentUserService: CurrentUserService,
		private router: Router,
		public modalService: NgbModal,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		// get org list
		this.getAllList();
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canUpdateUnit = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_DELETE);
		this.canPreview = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_LIST);
	}

	getAllList(): any {
		this.orgStructureService
			.getAll({ name: this.searchFilter.query, status: this.searchFilter.filter, page: this.pagination.page })
			.subscribe(
				data => {
					this.organizationList = data;
					if (!this.organizationList.docs.length) {
						this.noResultsFound = true;
					} else {
						this.noResultsFound = false;
					}
					this.setPagination(this.pagination.page, data.totalDocs, data.limit);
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
		this.orgStructureService.getAll({ name: query, status: filter }).subscribe(res => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.organizationList = res;
			if (!this.organizationList.docs.length) {
				this.noResultsFound = true;
			} else {
				this.noResultsFound = false;
			}
			this.loading = false;
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllList();
	}

	onPreview(id: string): void {
		this.router.navigate([`admin/org-structure/preview/${id}`]);
	}

	deleteModal(orgItem: OrgStructure): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			'settings.evaluation_form.delete_form_modal_text',
			{
				form: orgItem.name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.orgStructureService.delete(orgItem._id).subscribe(
						() => {
							this.alertMessage = this.translateService.instant(
								'settings.org_structure.delete_form_success',
								{ form: orgItem.name },
							);
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.alertMessage = error.error?.errors[0]?.msg;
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
