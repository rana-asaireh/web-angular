import { Component, OnInit } from '@angular/core';
import { OrgStructureService } from '../service/org-structure.service';
import { Pagination } from '@shared/models/pagination.model';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
@Component({
	selector: 'hyr-organizations-list',
	templateUrl: './org-list.component.html',
	styleUrls: ['./org-list.component.scss'],
})
export class OrgListComponent implements OnInit {
	organizationList: OrgStructureDocs | null = null;
	pagination: Pagination = getPaginationInitials();
	searchFilter: any = {
		name: '',
		status: 'active',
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
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			console.log(params, this.pagination.page);
			this.searchFilter.name = params.name ?? '';
			this.searchFilter.status = params.status ?? 'active';
			// get org list
			this.getAllList(params?.term ?? '', params?.status ?? this.searchFilter.status);
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canUpdateUnit = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_DELETE);
	}

	getAllList(name = this.searchFilter.name, status = this.searchFilter.filter): any {
		this.orgStructureService
			.getAll({
				name,
				status,
				page: this.pagination.page,
				sort: 'createdAt:desc',
			})
			.subscribe(
				data => {
					this.organizationList = data;
					this.noResultsFound = !this.organizationList.docs.length;
					this.setPagination(this.pagination.page, data.totalDocs, data.limit);
				},
				() => {},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/org-structure/units/${id}`]);
	}

	submitSearch({ term, status }: any): void {
		this.loading = true;
		if (term) {
			this.searchFilter.query = term;
		}
		if (status) {
			this.searchFilter.filter = status;
		}
		this.orgStructureService.getAll({ name: term, status, sort: 'createdAt:desc' }).subscribe(res => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.organizationList = res;
			this.noResultsFound = !this.organizationList.docs.length;
			this.loading = false;
		});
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
		this.getAllList();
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

	reset($event: FormGroup): void {
		$event.reset();
		this.searchFilter.status = 'active';
		this.searchFilter = { ...this.searchFilter };
		this.router.navigate([], { queryParams: {} });
	}
}
