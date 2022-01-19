import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EVALUATION_FORM_QUESTION_TYPES, getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormLayoutPreviewComponent } from '../../evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { EvaluationFormLayoutService } from '../../evaluation-form-layout-list/evaluation-form-layout.service';
import { EvaluationFormThemeService } from '../evaluation-form-theme.service';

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
	pagination: Pagination = getPaginationInitials();
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private toastService: ToastService,
		private evluationFormLayoutService: EvaluationFormLayoutService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getAllThemes();
	}

	initRoles(): void {
		// For now we will not give the user the ability to modify this theme
		this.canCreate = false;
		this.canEdit = false;
		this.canDelete = false;
	}

	getAllThemes(page = 1): void {
		this.evaluationFormThemeService
			.getAll({ page, name: this.query, status: this.selectedFilter })
			.subscribe(data => {
				this.themeList = data;
				this.setPagination(data.page || 1, data.totalDocs, data.limit);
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
				modal.componentInstance.categories = this.generatePreviewLayoutCategories();
				modal.componentInstance.markingCriteria = this.generatePreviewLayoutMarkingCriteria();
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
		this.query = $event.query;
		this.selectedFilter = $event.filter;
		this.getAllThemes();
	}

	generatePreviewLayoutCategories(): any[] {
		return [
			{
				_id: '1',
				name: 'Weighted questions',
				number_of_free_questions: 0,
				weight: 30,
				criteria: [
					{
						_id: 'Q1',
						display_name: 'Question 1',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
				],
			},
			{
				_id: '2',
				name: 'Yes or no questions',
				number_of_free_questions: 0,
				weight: 30,
				criteria: [
					{
						_id: 'Q1',
						display_name: 'Question 1',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
				],
			},
			{
				_id: '2',
				name: 'Free questions',
				number_of_free_questions: 3,
				weight: 30,
				criteria: [
					{
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
				],
			},
		];
	}

	generatePreviewLayoutMarkingCriteria(): EvaluationMarkingCriterion[] {
		return [
			{
				name: 'Low',
				value: 1,
			},
			{
				name: 'Mid',
				value: 2,
			},
			{
				name: 'Hight',
				value: 3,
			},
		];
	}
}
