import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { EvaluationFormLayoutPreviewComponent } from '../../evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { EvaluationFormLayoutService } from '../../evaluation-form-layout-list/evaluation-form-layout.service';
import {
	Category,
	Criterion,
	EvaluationFormGetModel,
	EvaluationMarkingCriterion,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { CategoriesService } from '@shared/components/survey-components/select-category/categories.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	DEFAULT_EVALUATION_FORM_SCORE,
	EVALUATION_FORM_QUESTION_TYPES,
	EVALUATION_TYPE,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants/general';
import { ConvertScorePipe } from '@shared/pipes/convert-score.pipe';
import { lowerCaseTrim } from '@shared/utilities/string';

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
	@Input() evaluationFormScore = 100;
	@Input() enableLineScore = true;
	@Output() removeSectionClicked = new EventEmitter<any>();
	@Output() moveUpSectionClicked = new EventEmitter<any>();
	@Output() moveDownSectionClicked = new EventEmitter<any>();
	criteriaFormIndex!: number;
	type = EVALUATION_TYPE.EVALUATION_FORM;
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
	categories: Category[] = [];

	constructor(
		private categoriesService: CategoriesService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private convertScore: ConvertScorePipe,
	) {
		this.criteriaNamesList = [];
	}

	ngOnInit(): void {
		this.getCategories();
		this.getPredefinedCategories();
		this.initRoles();
		this.getActiveLayout();
	}

	getPredefinedCategories() {
		this.categoriesService.getPredefinedCategories().subscribe((categories: Category[]) => {
			this.categories = categories;
		});
	}

	ngOnChanges(): void {
		// for update case
		if (this.evaluationFormDetails) {
			this.criteriaFormsList.categories = this.evaluationFormDetails.categories.map((criteriaForm: any) => {
				return {
					_id: this.removeSpaces(criteriaForm.name),
					name: criteriaForm.name,
					display_name: criteriaForm.translations
						? criteriaForm.translations[this.translate.currentLang.toUpperCase()]?.name
						: criteriaForm.name,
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
		const newCategory = this.categoriesList.find(
			(item: any) =>
				lowerCaseTrim(item.key) === lowerCaseTrim(categoryName) ||
				lowerCaseTrim(item.label) === lowerCaseTrim(categoryName),
		);
		if (newCategory) {
			this.toastService.show(this.translate.instant('settings.evaluation_form.the_category_already_exist'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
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
				name: event.input.placeholder || event.input.label,
				display_name: event.input.label,
			});
		} else {
			// todo:: show alert on remove category
			// remove criteria form from the list
			this.removeCategory(event.input.key);
		}
	}
	removeCategory(key: string): void {
		const index = this.criteriaFormsList.categories.findIndex((element: any) => {
			return this.removeSpaces(element?.name) === this.removeSpaces(key);
		});
		this.criteriaFormsList.categories.splice(index, 1);
		this.evaluationFormDetails?.categories.splice(index, 1);
		this.criteriaForms.removeControl(key);
		//retrigger child component
		this.categoriesList = [...this.categoriesList];
	}
	generateEvaluationFormPayload(): any {
		const criteriaListArray: any = [];

		for (const category of this.criteriaFormsList.categories) {
			criteriaListArray.push(this.formGroup.value.criteriaForms[category._id]);
		}

		let totalCount = 0;
		criteriaListArray.map((criteriaForm: any) => {
			totalCount = totalCount + Number(criteriaForm.totalCriteriaWeight);
		});

		if (totalCount === this.evaluationFormScore) {
			return {
				name: this.formGroup.value.evaluationName,
				categories: criteriaListArray.map((criteriaForm: any) => {
					return {
						name: criteriaForm.name,
						weight: Number(criteriaForm.totalCriteriaWeight),
						translations: this.categories.find((item: Category) => item.name === criteriaForm.name)
							?.translations,
						criteria: criteriaForm.criterias.map((item: any) => {
							return {
								display_name: item.name,
								weight: Number(item.weight),
								type: item.type,
								optional: !!item.optional,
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
			const allQuestionsAreYesNo =
				(this.formGroup.value.criteriaForms[key].criterias as any[]).length ===
				(this.formGroup.value.criteriaForms[key].criterias as any[]).filter(
					criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
				).length;

			if (allQuestionsAreYesNo && Number(this.formGroup.value.criteriaForms[key].totalCriteriaWeight) !== 0) {
				// category weight should be zero
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.category_with_yes_no_questions_only_weight_error'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				return false;
			}

			const numberOfFreeQuestions = (this.formGroup.value.criteriaForms[key].criterias as any[]).filter(
				criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
			).length;

			if (!numberOfFreeQuestions && totalInnerWeight !== this.evaluationFormScore && !allQuestionsAreYesNo) {
				// total weight of weighted questions should be exactly 100
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.inner_weights_should_equal', {
						score: this.evaluationFormScore,
					}),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				return false;
			}
		}
		return true;
	}

	isMarkingCriteriaInvalid(markingCriteria: EvaluationMarkingCriterion[]): boolean {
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

		if (this.isMarkingCriteriaInvalid(this.formGroup.value.evaluation_marking_criteria)) {
			return;
		}

		if (this.formGroup.valid) {
			if (!this.checkInnerWeightsCount()) {
				return;
			}
			if (this.generateEvaluationFormPayload().msg === 'totalShouldBeEqual100') {
				this.toastService.show(
					this.translate.instant('settings.evaluation_form.total_category_weight_should_equal', {
						score: this.evaluationFormScore,
					}),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				return;
			}
			this.formSubmitted.emit(this.generateEvaluationFormPayload());
		}
	}

	previewEvaluationForm(): void {
		if (!this.checkInnerWeightsCount()) {
			return;
		}
		if (this.generateEvaluationFormPayload().msg === 'totalShouldBeEqual100') {
			this.toastService.show(
				this.translate.instant('settings.evaluation_form.total_category_weight_should_equal', {
					score: this.evaluationFormScore,
				}),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}
		if (this.isMarkingCriteriaInvalid(this.formGroup.value.evaluation_marking_criteria)) {
			return;
		}
		const categories = this.prepareCategoriesForPreview();
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.categories = categories;
		modal.componentInstance.content = this.evaluationFormLayoutContent;
		modal.componentInstance.markingCriteria = this.prepareMarkingCriteriaForPreview(
			this.formGroup.value.evaluation_marking_criteria,
		);
		modal.componentInstance.recommendationOptions = this.formGroup.value.recommendation_options;
	}

	prepareCategoriesForPreview(): Category {
		let fullScore: number;
		let currentScore: number;
		if (this.evaluationFormScore !== DEFAULT_EVALUATION_FORM_SCORE) {
			fullScore = 100;
			currentScore = this.evaluationFormScore;
		}
		const categories = this.generateEvaluationFormPayload().categories;
		categories.forEach((category: Category, index: number) => {
			category._id = index + '';
			category.weight = this.convertScore.transform(category.weight, fullScore, currentScore);
			category.criteria.forEach((criterea: Criterion, criIndex: number) => {
				criterea._id = index + '_' + criIndex;
				criterea.weight = this.convertScore.transform(criterea.weight, fullScore, currentScore);
			});
		});

		return categories;
	}

	prepareMarkingCriteriaForPreview(
		evaluationMarkingCriteria: EvaluationMarkingCriterion[],
	): EvaluationMarkingCriterion[] {
		let fullScore: number;
		let currentScore: number;
		if (this.evaluationFormScore !== DEFAULT_EVALUATION_FORM_SCORE) {
			fullScore = 100;
			currentScore = this.evaluationFormScore;
		}
		return evaluationMarkingCriteria.map(markingCriteria => {
			return {
				...markingCriteria,
				value: this.convertScore.transform(markingCriteria.value, fullScore, currentScore),
			};
		});
	}
	removeSection(index: number): void {
		const removeSectionModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeSectionModalReference.componentInstance.body = this.translate.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_section',
		);
		removeSectionModalReference.result
			.then(() => {
				this.removeCategory(this.criteriaFormsList.categories[index].name);
				this.toastService.show(this.translate.instant('settings.form_builder.section_deleted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			})
			.catch(() => {});
	}
	moveSectionUp(index: number): void {
		const sectionToMove = this.criteriaFormsList.categories?.splice(index, 1);
		this.criteriaFormsList.categories?.splice(index - 1, 0, sectionToMove[0]);
	}

	moveSectionDown(index: number): void {
		const sectionToMove = this.criteriaFormsList.categories?.splice(index, 1);
		this.criteriaFormsList.categories?.splice(index + 1, 0, sectionToMove[0]);
	}
}
