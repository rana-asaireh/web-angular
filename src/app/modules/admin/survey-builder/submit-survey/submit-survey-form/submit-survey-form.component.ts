import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SurveyLayoutService } from '../../service/survey-layout.service';
import {
	SurveyGetModel,
	SurveyMarkingCriterion,
	RecommendationOption,
	SurveyPayload,
} from '@shared/models/survey.model';
import { CategoriesService } from '@shared/components/survey-components/select-category/categories.service';
import { removeSpaces } from '@shared/utilities/string';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION, SURVEY_QUESTION_TYPES } from '@shared/constants/general';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SurveyLayoutPreviewModalComponent } from '../../survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview-modal/survey-layout-preview-modal.component';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-submit-survey-form',
	templateUrl: './submit-survey-form.component.html',
	styleUrls: ['./submit-survey-form.component.scss'],
})
export class SubmitSurveyFormComponent implements OnInit, OnChanges {
	@Input() action = INPUT_ACTION.CREATE;
	@Input() surveyDetails: SurveyGetModel | undefined;
	@Input() isLoading = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	criteriaFormsList = { name: '', categories: [] as any };
	categoriesList = [];
	criteriaNamesList: string[];
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	atLeastOneCriteriaFormError = false;
	surveyLayoutContent = '';
	markingCriteriaNamesDuplicated = false;
	markingCriteriaValuesDuplicated = false;
	recommendationOptionsNamesDuplicated = false;

	constructor(
		private categoriesService: CategoriesService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private surveyLayoutService: SurveyLayoutService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {
		this.criteriaNamesList = [];
	}

	ngOnInit(): void {
		this.getCategories();
		this.initRoles();
		this.getActiveLayout();
	}

	ngOnChanges(): void {
		// for update case
		if (this.surveyDetails) {
			this.criteriaFormsList.categories = this.surveyDetails.categories.map((criteriaForm: any) => {
				return {
					_id: this.removeSpaces(criteriaForm.name),
					name: criteriaForm.name,
					display_name: this.getFieldTranslation.transform(criteriaForm),
				};
			});
		}
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_DELETE);
	}

	getActiveLayout(): void {
		this.surveyLayoutService.getActiveLayout().subscribe(layout => {
			this.surveyLayoutContent = layout ? layout.content : '';
		});
	}

	removeSpaces(name: string): string {
		if (name) {
			return removeSpaces(name);
		}
		return '';
	}

	// add new category locally
	addNewCategory(categoryName: string): void {
		this.categoriesService.addNewCategory(this.categoriesList, categoryName).subscribe(
			(data: any) => {
				this.categoriesList = data;
				// activate the new custom checkbox
				document?.getElementById(this.removeSpaces(categoryName))?.click();
			},
			() => {},
		);
	}

	// get categories list
	getCategories(): void {
		this.categoriesService.getCategories().subscribe(
			data => {
				this.categoriesList = data;
			},
			() => {},
		);
	}

	get criteriaForms(): any {
		return this.formGroup.get('criteriaForms') as FormGroup;
	}

	categoryClicked(event: any): void {
		if (event.control.value) {
			// add new criteria form to the list
			this.criteriaFormsList.categories.push({
				_id: this.removeSpaces(event.input.key),
				name: event.input.label,
				display_name: event.input.label,
			});
		} else {
			// todo:: show alert on remove category
			// remove criteria form from the list
			const index = this.criteriaFormsList.categories.findIndex((element: SurveyGetModel) => {
				return this.removeSpaces(element?.name) === this.removeSpaces(event.input.key);
			});
			this.removeCategory(index);
		}
	}

	generateSurveyPayload(): SurveyPayload {
		const criteriaListArray: any = [];
		const criteriaItems = Object.entries(this.formGroup.value.criteriaForms);

		for (const [key] of criteriaItems) {
			criteriaListArray.push(this.formGroup.value.criteriaForms[key]);
		}

		let totalCount = 0;
		criteriaListArray.map((criteriaForm: any) => {
			totalCount = totalCount + Number(criteriaForm.totalCriteriaWeight);
		});
		if (totalCount === 100) {
			return {
				name: this.formGroup.value.evaluationName,
				categories: criteriaListArray.map((criteriaForm: any) => {
					return {
						name: criteriaForm.name,
						weight: Number(criteriaForm.totalCriteriaWeight),
						criteria: criteriaForm.criterias.map((item: any) => {
							return {
								display_name: item.name,
								weight: Number(item.weight),
								type: item.type,
							};
						}),
						number_of_free_questions: criteriaForm.criterias.filter(
							(item: any) => item.type === SURVEY_QUESTION_TYPES.FREE_QUESTION,
						).length,
					};
				}),
				survey_marking_criteria: this.formGroup.value.survey_marking_criteria,
				recommendation_options: this.formGroup.value.recommendation_options,
			};
		}
		return { msg: 'totalShouldBeEqual100' };
	}

	checkInnerWeightsCount(): boolean {
		for (const [key] of Object.entries(this.formGroup.value.criteriaForms)) {
			let totalInnerWeight = 0;
			for (const criteria of this.formGroup.value.criteriaForms[key].criterias) {
				if (criteria.type === SURVEY_QUESTION_TYPES.WEIGHTED_QUESTION) {
					totalInnerWeight += Number(criteria.weight);
				}
			}
			const allQuestionsAreYesNo =
				(this.formGroup.value.criteriaForms[key].criterias as any[]).length ===
				(this.formGroup.value.criteriaForms[key].criterias as any[]).filter(
					criterion => criterion.type === SURVEY_QUESTION_TYPES.YES_NO_QUESTION,
				).length;

			if (allQuestionsAreYesNo && Number(this.formGroup.value.criteriaForms[key].totalCriteriaWeight) !== 0) {
				// category weight should be zero
				this.toastService.show(
					this.translate.instant('settings.survey.category_with_yes_no_questions_only_weight_error'),
					{
						classname: 'bg-danger text-light',
					},
				);
				return false;
			}

			const numberOfFreeQuestions = (this.formGroup.value.criteriaForms[key].criterias as any[]).filter(
				criterion => criterion.type === SURVEY_QUESTION_TYPES.FREE_QUESTION,
			).length;
			if (!numberOfFreeQuestions && totalInnerWeight !== 100 && !allQuestionsAreYesNo) {
				// total weight of weighted questions should be exactly 100
				this.toastService.show(this.translate.instant('settings.survey.inner_weights_should_equal_100'), {
					classname: 'bg-danger text-light',
				});
				return false;
			}
		}
		return true;
	}

	isMarkingCriteriaInvalid(markingCriteria: SurveyMarkingCriterion[]): boolean {
		const namesArr = markingCriteria.map(markingCriterion => markingCriterion.name);
		const valuesArr = markingCriteria.map(markingCriterion => markingCriterion.value.toString());
		this.markingCriteriaNamesDuplicated = new Set(namesArr).size !== namesArr.length;
		this.markingCriteriaValuesDuplicated = new Set(valuesArr).size !== valuesArr.length;
		this.recommendationOptionsNamesDuplicated = this.validateRecommendationOptions(
			this.formGroup.value.recommendation_options,
		);

		return (
			this.markingCriteriaNamesDuplicated ||
			this.markingCriteriaValuesDuplicated ||
			this.recommendationOptionsNamesDuplicated
		);
	}

	validateRecommendationOptions(recommendationOptions: RecommendationOption[]): boolean {
		const namesArr = recommendationOptions.map(recommendationOption => recommendationOption.name);
		return new Set(namesArr).size !== namesArr.length;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.atLeastOneCriteriaFormError = !this.formGroup.controls.criteriaForms;

		if (
			this.formGroup.controls.criteriaForms &&
			Object.keys(this.formGroup.controls.criteriaForms.value).length === 0
		) {
			this.atLeastOneCriteriaFormError = true;
		}

		if (this.isMarkingCriteriaInvalid(this.formGroup.value.survey_marking_criteria)) {
			return;
		}

		if (this.formGroup.valid) {
			if (!this.checkInnerWeightsCount()) {
				return;
			}
			if (this.generateSurveyPayload().msg === 'totalShouldBeEqual100') {
				this.toastService.show(
					this.translate.instant('settings.survey.total_category_weight_should_equal_100'),
					{
						classname: 'bg-danger text-light',
					},
				);
				return;
			}
			this.formSubmitted.emit(this.generateSurveyPayload());
		}
	}

	previewSurvey(): void {
		if (!this.checkInnerWeightsCount()) {
			return;
		}
		if (this.generateSurveyPayload().msg === 'totalShouldBeEqual100') {
			this.toastService.show(this.translate.instant('settings.survey.total_category_weight_should_equal_100'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		if (this.isMarkingCriteriaInvalid(this.formGroup.value.survey_marking_criteria)) {
			return;
		}
		const surveyData = this.generateSurveyPayload();
		const modal = this.modalService.open(SurveyLayoutPreviewModalComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.form = this.formGroup;
		modal.componentInstance.categories = surveyData;
		modal.componentInstance.content = this.surveyLayoutContent;
		modal.componentInstance.markingCriteria = this.formGroup.value.survey_marking_criteria;
		modal.componentInstance.recommendationOptions = this.formGroup.value.recommendation_options;
	}

	removeSection(index: number): void {
		const removeSectionModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeSectionModalReference.componentInstance.body = this.translate.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_section',
		);
		removeSectionModalReference.componentInstance.header = this.translate.instant(
			'settings.dropdown_values.delete',
		);
		removeSectionModalReference.result
			.then(() => {
				this.removeCategory(this.criteriaFormsList.categories[index].name);
				this.toastService.show(this.translate.instant('settings.form_builder.section_deleted_successfully'), {
					classname: 'bg-success text-light',
				});
			})
			.catch(() => {});
	}

	removeCategory(index: number) {
		const category = this.criteriaFormsList?.categories[index];
		const currentLanguage = this.getFieldTranslation?.currentUserLanguage;
		const categoryName = category?.translations?.[currentLanguage]?.name || category?.name;
		this.criteriaForms.removeControl(this.removeSpaces(categoryName));
		this.criteriaFormsList.categories.splice(index, 1);
		this.surveyDetails?.categories.splice(index, 1);
		//retrigger child component
		this.categoriesList = [...this.categoriesList];
	}
}
