import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES, NUMBER_ROUND_2_DIGITS } from '@shared/constants';
import { ThemeVariables } from '@shared/models/evaluation-form-theme.model';
import { Category, Criterion, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-category',
	templateUrl: './standard-evaluation-form-category.component.html',
	styleUrls: ['./standard-evaluation-form-category.component.scss'],
})
export class StandardEvaluationFormCategoryComponent implements OnInit, AfterViewInit {
	@Input() category!: Category;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() formValue: any;
	@Input() themeVariables: ThemeVariables = { isRadio: true };
	@Output() categoryScoreChanged = new EventEmitter<any>();
	comments!: InputBase<string>;
	categoryInformation: {
		categoryId: string;
		categoryWeight: number;
		criteria: { id: string; weight: number; value: number; type: string }[];
		comments: string;
	} = {
		categoryId: '',
		categoryWeight: 0,
		criteria: [],
		comments: '',
	};
	categoryScore = 0;
	isFreeQuestion = EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION;
	categoryFreeQuestions: Criterion[] = [];
	// yes_or_no_questions and weighted_questions
	categoryNonFreeQuestions: Criterion[] = [];
	weightedQuestionsWeightSum = 0;
	weightsRestored = false;
	showFreeQuestionNamesErrorMsg = false;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCommentsToCategoryForm();
		this.weightedQuestionsWeightSum = this.getSumOfWeightedQuestionsWeights(this.category.criteria);
		this.getQuestions(this.category.criteria);
		this.prepareCategoryInformation();
	}

	addCommentsToCategoryForm(): void {
		let inputKey = '';
		if (this.isPreview) {
			inputKey = this.category.name + 'Comments';
		} else {
			inputKey = this.category._id + 'Comments';
		}
		this.comments = new TextArea({
			key: inputKey,
			label: '',
			config: {
				rows: 7,
				isReadOnly: !this.isPreview,
			},
			value: this.category.comment,
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.comments));
	}

	prepareCategoryInformation(): void {
		this.categoryInformation.comments = this.category?.comment || '';
		this.categoryInformation.categoryId = this.category._id;
		this.categoryInformation.categoryWeight = this.category.weight;
		this.categoryInformation.criteria = (this.category.criteria as any[])
			.filter(criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION)
			.map(criterion => {
				return {
					id: criterion._id,
					weight:
						this.categoryFreeQuestions.length && this.weightedQuestionsWeightSum
							? criterion.weight * (100.0 / this.weightedQuestionsWeightSum)
							: criterion.weight,
					value: 0,
					type: criterion.type,
				};
			});
	}

	criterionValueChanged(event: { criterion: Criterion; value: number }): void {
		if (event.criterion.type === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION) {
			// Yes/No questions' values are not part of the score calculation
			return;
		}
		const criterionToUpdate = this.categoryInformation.criteria.find(
			criterion => criterion.id === event.criterion._id,
		);
		if (criterionToUpdate) {
			criterionToUpdate.value = event.value;
			this.calculateCategoryScore();
		} else {
			// if it's not found then it's a free question that is answered for the first time
			this.addFreeQuestionToCategoryInfo(event);
		}
	}

	addFreeQuestionToCategoryInfo(event: { criterion: Criterion; value: number }): void {
		const criterionToAdd = {
			id: event.criterion._id,
			weight: 0,
			value: event.value,
			type: event.criterion.type,
		};
		const freeQuestions = this.categoryInformation.criteria.filter(
			criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
		);
		if (!freeQuestions.length) {
			// if there are no other free questions the this new question will take 100 - weightedQuestionsWeightSum
			criterionToAdd.weight = 100 - this.weightedQuestionsWeightSum;
		} else {
			// 100 - weightedQuestionsWeightSum will be divided on all of the free questions equally
			const newWeight = (100 - this.weightedQuestionsWeightSum) / (freeQuestions.length + 1);
			freeQuestions.forEach(freeQuestion => {
				freeQuestion.weight = newWeight;
			});
			criterionToAdd.weight = newWeight;
		}
		this.categoryInformation.criteria.push(criterionToAdd);
		if (!this.weightsRestored) {
			// restore weighted questions' original weights if not restored
			this.restoreWeightedQuestionsWeights(this.category.criteria);
		}
		this.calculateCategoryScore();
	}

	restoreWeightedQuestionsWeights(criteria: Criterion[]): void {
		this.categoryInformation.criteria
			.filter(criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION)
			.forEach(criterion => {
				criterion.weight = criteria.find(item => item._id === criterion.id)?.weight || 0;
			});
		this.weightsRestored = true;
	}

	calculateCategoryScore(): void {
		this.categoryScore = 0;
		this.categoryInformation.criteria.forEach(criterion => {
			this.categoryScore += (criterion.value * criterion.weight) / 100.0;
		});
		this.categoryScore = (this.categoryScore * this.categoryInformation.categoryWeight) / 100.0;
		this.categoryScoreChanged.emit({ id: this.categoryInformation.categoryId, score: this.categoryScore });
	}

	getQuestions(criteria: Criterion[]): void {
		if (!this.formValue) {
			this.categoryFreeQuestions = [];
			this.categoryNonFreeQuestions = [];
		} else {
			criteria.forEach((criterion, index) => {
				criterion.question_number = index;
				if (criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION) {
					this.categoryFreeQuestions.push(criterion);
				} else {
					this.categoryNonFreeQuestions.push(criterion);
				}
			});
		}
	}

	getSumOfWeightedQuestionsWeights(criteria: Criterion[]): number {
		return criteria
			.filter(criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION)
			.reduce((total, criterion) => total + criterion.weight, 0);
	}

	freeQuestionNameChanged(): void {
		// a;; names must be unique
		const freeQuestionNames = Object.entries(this.form.value)
			.filter(([objKey, objValue]) => objKey.includes('display_name_') && objValue)
			.map(([, objValue]) => objValue);
		this.showFreeQuestionNamesErrorMsg = new Set(freeQuestionNames).size !== freeQuestionNames.length;
	}

	ngAfterViewInit(): void {
		// to fill the evaluation answers rate
		// TODO: to be removed from here and fill inside hyr-standard-evaluation-form-criteria
		if (this.formValue) {
			this.form.patchValue(this.formValue);
		}
	}
}
