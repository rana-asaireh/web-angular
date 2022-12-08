import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { SurveyTheme, SurveyThemeList } from '@shared/models/survey-theme.model';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { SurveyLayoutService } from '../../service/survey-layout.service';
import { SurveyThemeService } from '../../service/survey-theme.service';
import { SurveyLayoutPreviewComponent } from '../../survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview.component';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
@Component({
	selector: 'hyr-survey-builder-theme-list',
	templateUrl: './survey-builder-theme-list.component.html',
	styleUrls: ['./survey-builder-theme-list.component.scss'],
})
export class SurveyBuilderThemeListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	themeList!: SurveyThemeList;
	pagination: Pagination = getPaginationInitials();
	query = '';

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private surveyThemeService: SurveyThemeService,
		private toastService: ToastService,
		private surveyLayoutService: SurveyLayoutService,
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
			this.getAllThemes(this.pagination.page);
		});
	}

	initRoles(): void {
		// For now we will not give the user the ability to modify this theme
		this.canCreate = false;
		this.canEdit = false;
		this.canDelete = false;
	}

	getAllThemes(page = 1): void {
		this.surveyThemeService
			.getAll({ page, name: this.query, status: FilterStatusOptions.ACTIVE })
			.subscribe(data => {
				this.themeList = data;
				this.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditTheme(theme: SurveyTheme): void {
		this.router.navigate([`admin/survey-builder/theme/update/${theme._id}`]);
	}

	assignActive(theme: SurveyTheme): void {
		theme.active = true;
		this.surveyThemeService.update(theme._id, theme).subscribe(() => {
			this.getAllThemes();
		});
	}

	onDeleteTheme(theme: SurveyTheme): void {
		const modal = this.modalService.open(ModalComponent);
		if (theme.deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.survey.survey_theme_restore_confirmation',
			);
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.survey.survey_theme_delete_confirmation',
			);
		}
		modal.result
			.then(
				() => {
					this.deleteTheme(theme._id || '', theme.deleted);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteTheme(id: string, restore = false): void {
		this.surveyThemeService.delete(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_theme_restored_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_theme_deleted_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllThemes();
		});
	}

	previewTheme(theme: SurveyTheme): void {
		if (theme) {
			this.surveyLayoutService.getActiveLayout().subscribe(layout => {
				const modal = this.modalService.open(SurveyLayoutPreviewComponent, { size: 'xl' });
				modal.componentInstance.content = layout?.content;
				modal.componentInstance.categories = this.surveyThemeService.generatePreviewLayoutCategories();
				modal.componentInstance.markingCriteria = this.surveyThemeService.generatePreviewLayoutMarkingCriteria();
				modal.componentInstance.themeContent = theme.content;
				modal.result
					.then(
						() => {},
						() => {},
					)
					.catch(() => {})
					.finally();
			});
		}
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllThemes(this.pagination.page);
	}

	searchSubmitted($event: any): void {
		this.location.go(this.router.url);
		this.query = $event.query;
		this.getAllThemes();
	}
}
