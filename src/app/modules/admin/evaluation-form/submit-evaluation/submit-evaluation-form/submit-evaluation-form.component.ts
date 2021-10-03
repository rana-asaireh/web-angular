import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CategoriesService } from '../select-category/categories.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, EVALUATION_FORM_QUESTION_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { EvaluationFormLayoutPreviewComponent } from '../../../settings/theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { EvaluationFormLayoutService } from '../../../settings/theme/evaluation-form-layout-list/evaluation-form-layout.service';
import {
	EvaluationFormGetModel,
	EvaluationMarkingCriterion,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-submit-evaluation-form',
	templateUrl: './submit-evaluation-form.component.html',
	styleUrls: ['./submit-evaluation-form.component.scss'],
})
export class SubmitEvaluationFormComponent implements OnInit, OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	criteriaFormsList = { name: '', categories: [] as any };
	@Input() action = 'create';
	@Input() evaluationFormDetails: EvaluationFormGetModel | undefined;
	categoriesList = [];
	criteriaNamesList: string[];
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	atLeastOneCriteriaFormError = false;
	evaluationFormLayoutContent = '';
	markingCriteriaNamesDuplicated = false;
	markingCriteriaValuesDuplicated = false;
	recommendationOptionsNamesDuplicated = false;

	constructor(
		private categoriesService: CategoriesService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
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
		if (this.evaluationFormDetails) {
			this.criteriaFormsList.categories = this.evaluationFormDetails.categories.map((criteriaForm: any) => {
				return {
					_id: this.removeSpaces(criteriaForm.name),
					name: criteriaForm.name,
				};
			});
		}
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_DELETE);
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	removeSpaces(name: string): string {
		if (name) {
			return name.replace(/ /g, '');
		}
		return '';
	}

	// add new category locally
	addNewCategory(categoryName: string): void {
		this.categoriesService.addNewCategory(this.categoriesList, categoryName).subscribe(
			data => {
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
			});
		} else {
			// todo:: show alert on remove category
			// remove criteria form from the list
			const index = this.criteriaFormsList.categories.findIndex((element: any) => {
				return this.removeSpaces(element?.name) === this.removeSpaces(event.input.key);
			});

			this.criteriaFormsList.categories.splice(index, 1);
			this.evaluationFormDetails?.categories.splice(index, 1);
			this.criteriaForms.removeControl(event.input.key);
		}
	}

	generateEvaluationFormPayload(): any {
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
							(item: any) => item.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
						).length,
					};
				}),
				evaluation_marking_criteria: this.formGroup.value.evaluation_marking_criteria,
				recommendation_options: this.formGroup.value.recommendation_options,
			};
		}
		return { msg: 'totalShouldBeEqual100' };
	}

	checkInnerWeightsCount(): boolean {
		for (const [key] of Object.entries(this.formGroup.value.criteriaForms)) {
			let totalInnerWeight = 0;
			for (const criteria of this.formGroup.value.criteriaForms[key].criterias) {
				if (criteria.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION) {
					totalInnerWeight += Number(criteria.weight);
				}
			}

			if (totalInnerWeight !== 100) {
				return false;
			}
		}
		return true;
	}

	validateMarkingCriteria(
		markingCriteria: EvaluationMarkingCriterion[],
	): { namesDuplicated: boolean; valuesDuplicated: boolean } {
		const namesArr = markingCriteria.map(markingCriterion => markingCriterion.name);
		const valuesArr = markingCriteria.map(markingCriterion => markingCriterion.value);
		return {
			namesDuplicated: new Set(namesArr).size !== namesArr.length,
			valuesDuplicated: new Set(valuesArr).size !== valuesArr.length,
		};
	}

	validateRecommendationOptions(recommendationOptions: RecommendationOption[]): boolean {
		const namesArr = recommendationOptions.map(recommendationOption => recommendationOption.name);
		return new Set(namesArr).size !== namesArr.length;
	}

	criteriaTypesValid(): boolean {
		// each category must have at least one weighted question
		let hasWeightedQuestion = true;
		Object.values(this.formGroup.value.criteriaForms).forEach((category: any) => {
			hasWeightedQuestion =
				hasWeightedQuestion &&
				category.criterias.some(
					(criterion: any) => criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
				);
		});
		return hasWeightedQuestion;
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

		const markingCriteriaValidations = this.validateMarkingCriteria(
			this.formGroup.value.evaluation_marking_criteria,
		);
		this.markingCriteriaNamesDuplicated = markingCriteriaValidations.namesDuplicated;
		this.markingCriteriaValuesDuplicated = markingCriteriaValidations.valuesDuplicated;
		this.recommendationOptionsNamesDuplicated = this.validateRecommendationOptions(
			this.formGroup.value.recommendation_options,
		);

		if (
			this.markingCriteriaNamesDuplicated ||
			this.markingCriteriaValuesDuplicated ||
			this.recommendationOptionsNamesDuplicated
		) {
			return;
		}

		if (this.formGroup.valid) {
			if (!this.criteriaTypesValid()) {
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.category_criteria_type_error'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			} else if (!this.checkInnerWeightsCount()) {
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.inner_weights_should_equal_100'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			} else if (this.generateEvaluationFormPayload().msg === 'totalShouldBeEqual100') {
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.total_weight_should_equal_100'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			} else {
				this.formSubmitted.emit(this.generateEvaluationFormPayload());
			}
		}
	}

	previewEvaluationForm(): void {
		if (!this.criteriaTypesValid()) {
			this.toastService.show(this.translate.instant('settings.evaluation_form.category_criteria_type_error'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		if (!this.checkInnerWeightsCount()) {
			this.toastService.show(this.translate.instant('settings.evaluation_form.inner_weights_should_equal_100'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		} else if (this.generateEvaluationFormPayload().msg === 'totalShouldBeEqual100') {
			this.toastService.show(this.translate.instant('settings.evaluation_form.total_weight_should_equal_100'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		const markingCriteriaValidations = this.validateMarkingCriteria(
			this.formGroup.value.evaluation_marking_criteria,
		);
		this.markingCriteriaNamesDuplicated = markingCriteriaValidations.namesDuplicated;
		this.markingCriteriaValuesDuplicated = markingCriteriaValidations.valuesDuplicated;
		this.recommendationOptionsNamesDuplicated = this.validateRecommendationOptions(
			this.formGroup.value.recommendation_options,
		);

		if (
			this.markingCriteriaNamesDuplicated ||
			this.markingCriteriaValuesDuplicated ||
			this.recommendationOptionsNamesDuplicated
		) {
			return;
		}
		const categories = this.generateEvaluationFormPayload().categories;
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});

		modal.componentInstance.categories = categories;
		modal.componentInstance.content = this.evaluationFormLayoutContent;
		modal.componentInstance.markingCriteria = this.formGroup.value.evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = this.formGroup.value.recommendation_options;
	}
}
