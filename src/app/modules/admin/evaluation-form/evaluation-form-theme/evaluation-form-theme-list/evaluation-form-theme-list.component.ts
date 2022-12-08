import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormLayoutPreviewComponent } from '../../evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { EvaluationFormLayoutService } from '../../evaluation-form-layout-list/evaluation-form-layout.service';
import { EvaluationFormThemeService } from '../evaluation-form-theme.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-evaluation-form-theme-list',
	templateUrl: './evaluation-form-theme-list.component.html',
	styleUrls: ['./evaluation-form-theme-list.component.scss'],
})
export class EvaluationFormThemeListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	themeList!: EvaluationFormThemeList;
	query = '';

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private toastService: ToastService,
		private evluationFormLayoutService: EvaluationFormLayoutService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.query = queryParams?.query || '';

		this.initRoles();
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getAllThemes(this.filtersV2Service.pagination.page || 1);
		});
	}

	initRoles(): void {
		// For now we will not give the user the ability to modify this theme
		this.canCreate = false;
		this.canEdit = false;
		this.canDelete = false;
	}

	getAllThemes(page = 1): void {
		this.evaluationFormThemeService
			.getAll({ page, name: this.query, status: FilterStatusOptions.ACTIVE })
			.subscribe(data => {
				this.themeList = data;
				this.filtersV2Service.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditTheme(theme: EvaluationFormTheme): void {
		this.router.navigate([`admin/evaluation-form/theme/update/${theme._id}`]);
	}

	assignActive(theme: EvaluationFormTheme): void {
		theme.active = true;
		this.evaluationFormThemeService.update(theme._id, theme).subscribe(() => {
			this.getAllThemes();
		});
	}

	onDeleteTheme(theme: EvaluationFormTheme): void {
		const modal = this.modalService.open(ModalComponent);
		if (theme.deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.evaluation_form.theme.evaluation_form_theme_restore_confirmation',
			);
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.evaluation_form.theme.evaluation_form_theme_delete_confirmation',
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
		this.evaluationFormThemeService.delete(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_restored_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_deleted_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllThemes();
		});
	}

	previewTheme(theme: EvaluationFormTheme): void {
		if (theme) {
			this.evluationFormLayoutService.getActiveLayout().subscribe(layout => {
				const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, { size: 'xl' });
				modal.componentInstance.content = layout.content;
				modal.componentInstance.categories = this.evaluationFormThemeService.generatePreviewLayoutCategories();
				modal.componentInstance.markingCriteria = this.evaluationFormThemeService.generatePreviewLayoutMarkingCriteria();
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
		this.filtersV2Service.changePage(event);
		this.getAllThemes(event);
	}

	searchSubmitted($event: any): void {
		this.location.go(this.router.url);
		this.query = $event.query;
		this.changePage(1);
	}
}
