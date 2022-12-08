import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EvaluationFormLayoutGetModel, EvaluationFormLayoutList } from '@shared/models/evaluation-form-layout.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormLayoutService } from './evaluation-form-layout.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-evaluation-form-layout-list',
	templateUrl: './evaluation-form-layout-list.component.html',
	styleUrls: ['./evaluation-form-layout-list.component.scss'],
})
export class EvaluationFormLayoutListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	layoutList!: EvaluationFormLayoutList;
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.query = queryParams?.query || '';

		this.initRoles();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getAllLayouts(this.filtersV2Service.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_CREATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_DELETE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_UPDATE);
	}

	getAllLayouts(page = 1): void {
		this.evaluationFormLayoutService
			.getAllLayouts({ page, name: this.query, status: this.selectedFilter })
			.subscribe(data => {
				this.layoutList = data;
				this.filtersV2Service.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditLayout(layout: EvaluationFormLayoutGetModel): void {
		this.router.navigate([`admin/evaluation-form/layout/update/${layout._id}`]);
	}

	onDeleteLayout(layout: EvaluationFormLayoutGetModel): void {
		const modal = this.modalService.open(ModalComponent);
		if (layout.deleted) {
			// restore
			modal.componentInstance.body = this.translateService.instant('settings.theme.layout_restore_confirmation');
		} else {
			// delete
			modal.componentInstance.body = this.translateService.instant('settings.theme.layout_delete_confirmation');
		}
		modal.result
			.then(
				() => {
					this.deleteLayout(layout._id, layout.deleted);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteLayout(id: string, restore = false): void {
		this.evaluationFormLayoutService.deleteLayout(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant('settings.theme.evaluation_form_layout_restored_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.theme.evaluation_form_layout_deleted_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllLayouts();
		});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getAllLayouts(event);
	}

	searchSubmitted($event: any): void {
		this.location.go(this.router.url);
		this.query = $event.query;
		this.selectedFilter = $event.filter;
		this.changePage(1);
	}
}
