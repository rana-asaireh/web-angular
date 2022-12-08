import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SurveyLayoutGetModel, SurveyLayoutList } from '@shared/models/survey-layout.model';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { SurveyLayoutService } from '../service/survey-layout.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-survey-builder-layout-list',
	templateUrl: './survey-builder-layout-list.component.html',
	styleUrls: ['./survey-builder-layout-list.component.scss'],
})
export class SurveyBuilderLayoutListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	layoutList!: SurveyLayoutList;
	pagination: Pagination = getPaginationInitials();
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private surveyLayoutService: SurveyLayoutService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private location: Location,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.getAllLayouts(this.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LAYOUTS_CREATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LAYOUTS_DELETE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_LAYOUTS_UPDATE);
	}

	getAllLayouts(page = 1): void {
		this.surveyLayoutService
			.getAllLayouts({ page, name: this.query, status: this.selectedFilter })
			.subscribe(data => {
				this.layoutList = data;
				this.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditLayout(layout: SurveyLayoutGetModel): void {
		this.router.navigate([`admin/survey-builder/layout/update/${layout._id}`]);
	}

	onDeleteLayout(layout: SurveyLayoutGetModel): void {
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
		this.surveyLayoutService.deleteLayout(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_layout_restored_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_layout_deleted_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllLayouts();
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllLayouts(this.pagination.page);
	}

	searchSubmitted($event: any): void {
		this.location.go(this.router.url);
		this.query = $event.query;
		this.selectedFilter = $event.filter;
		this.getAllLayouts();
	}
}
