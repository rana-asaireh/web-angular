import { Component, OnInit } from '@angular/core';
import { OrgStructureService } from '../service/org-structure.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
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
	searchInputValue = '';
	currentUserLanguage = '';

	constructor(
		private orgStructureService: OrgStructureService,
		private currentUserService: CurrentUserService,
		private router: Router,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchFilter = {
				filter: queryParams?.filter || FilterStatusOptions.ACTIVE,
				query: queryParams?.term || '',
			};
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			// get org list
			this.getAllList();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_CREATE);
		this.canUpdateUnit = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ORG_STRUCTURE_DELETE);
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getAllList(): any {
		this.orgStructureService
			.getAll({
				name: this.searchFilter.query,
				status: this.searchFilter.filter,
				page: this.paginationService.pagination.page,
				sort: 'created_at:desc',
			})
			.subscribe(
				data => {
					this.organizationList = data;
					this.noResultsFound = !this.organizationList.docs.length;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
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

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	deleteModal(orgItem: OrgStructure): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			!orgItem.deleted ? 'settings.delete_value_modal_text_confirm' : 'settings.restore_value_modal_text',
			{
				value: orgItem.name,
			},
		);
		modal.componentInstance.header = orgItem.deleted
			? 'settings.dropdown_values.restore'
			: 'settings.dropdown_values.delete';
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
