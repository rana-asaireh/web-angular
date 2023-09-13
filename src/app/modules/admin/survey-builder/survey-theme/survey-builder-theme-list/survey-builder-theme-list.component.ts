import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { SurveyTheme, SurveyThemeList } from '@shared/models/survey-theme.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { SurveyLayoutService } from '../../service/survey-layout.service';
import { SurveyThemeService } from '../../service/survey-theme.service';
import { SurveyLayoutPreviewComponent } from '../../survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview.component';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';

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
	query = '';
	isLoading = true;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private surveyThemeService: SurveyThemeService,
		private toastService: ToastService,
		private surveyLayoutService: SurveyLayoutService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.query = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllThemes(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		// For now we will not give the user the ability to modify this theme
		this.canCreate = false;
		this.canEdit = false;
		this.canDelete = false;
	}

	getAllThemes(page = 1): void {
		this.surveyThemeService.getAll({ page, name: this.query, status: FilterStatusOptions.ACTIVE }).subscribe(
			data => {
				this.themeList = data;
				this.themeList.docs = [...data.docs, ...data.docs, { ...data.docs[0], active: false }];
				this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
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
		const modal = this.modalService.open(ModalComponent, { centered: true });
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
					{ classname: 'bg-success text-light' },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_theme_deleted_successfully'),
					{ classname: 'bg-success text-light' },
				);
			}
			this.getAllThemes();
		});
	}

	previewTheme(theme: SurveyTheme): void {
		if (theme) {
			this.surveyLayoutService.getActiveLayout().subscribe(layout => {
				const modal = this.modalService.open(SurveyLayoutPreviewComponent, { size: 'xl', centered: true });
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

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.query = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
