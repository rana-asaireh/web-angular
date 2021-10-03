import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants';
import { Criterion, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-category',
	templateUrl: './standard-evaluation-form-category.component.html',
	styleUrls: ['./standard-evaluation-form-category.component.scss'],
})
export class StandardEvaluationFormCategoryComponent implements OnInit {
	@Input() public category: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() formValue: any;
	@Output() categoryScoreChanged = new EventEmitter<any>();
	comments!: InputBase<string>;
	categoryInformation: {
		categoryId: string;
		categoryWeight: number;
		criteria: { id: string; weight: number; value: number; type: string }[];
	} = {
		categoryId: '',
		categoryWeight: 0,
		criteria: [],
	};
	categoryScore = 0;
	isFreeQuestion = EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION;
	numberOfAddedFreeQuestions = 0;
	categoryFreeQuestions: Criterion[] = [];
	addedFreeQuestions: Criterion[] = [];

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCommentsToCategoryForm();
		this.prepareCategoryInformation();
		this.getAllFreeQuestions(this.category.criteria);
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
			},
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.comments));
	}

	prepareCategoryInformation(): void {
		this.categoryInformation.categoryId = this.category._id;
		this.categoryInformation.categoryWeight = this.category.weight;
		this.categoryInformation.criteria = (this.category.criteria as any[])
			.filter(criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION)
			.map(criterion => {
				return { id: criterion._id, weight: criterion.weight, value: 0, type: criterion.type };
			});
	}

	criterionValueChanged(event: { id: string; value: number }): void {
		const criterionToUpdate = this.categoryInformation.criteria.find(criterion => criterion.id === event.id);
		if (criterionToUpdate) {
			criterionToUpdate.value = event.value;
			this.calculateCategoryScore();
		}
		console.log(this.form.value);
	}

	calculateCategoryScore(): void {
		this.categoryScore = 0;
		this.categoryInformation.criteria.forEach(criterion => {
			if (criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION) {
				this.categoryScore += (criterion.value * criterion.weight) / 100.0;
			}
		});
		this.categoryScore = (this.categoryScore * this.categoryInformation.categoryWeight) / 100.0;
		this.categoryScoreChanged.emit({ id: this.categoryInformation.categoryId, score: this.categoryScore });
	}

	getAllFreeQuestions(criteria: Criterion[]): void {
		this.categoryFreeQuestions = criteria.filter(
			criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
		);
	}

	addFreeQuestion(): void {
		const freeQuestionToBeAdded = this.categoryFreeQuestions[this.numberOfAddedFreeQuestions];
		this.fixWeights(freeQuestionToBeAdded);
		this.addedFreeQuestions.push(freeQuestionToBeAdded);
		this.numberOfAddedFreeQuestions++;
	}

	removeFreeQuestion(): void {
		this.addedFreeQuestions.pop();
		this.numberOfAddedFreeQuestions--;
	}

	fixWeights(criterionTobeAdded: Criterion): void {
		console.log(JSON.parse(JSON.stringify(this.categoryInformation.criteria)));
		this.categoryInformation.criteria.forEach(criterion => {
			criterion.weight = (this.category.criteria as any[]).find(cri => cri._id === criterion.id)?.weight;
		});
		console.log(JSON.parse(JSON.stringify(this.categoryInformation.criteria)));
		this.categoryInformation.criteria.push({
			id: criterionTobeAdded._id,
			weight: criterionTobeAdded.weight,
			value: 0,
			type: criterionTobeAdded.type,
		});
		console.log(JSON.parse(JSON.stringify(this.categoryInformation.criteria)));
		let weightSum = 0;
		this.categoryInformation.criteria.forEach(criterion => {
			weightSum += criterion.weight;
		});
		this.categoryInformation.criteria.forEach(criterion => {
			criterion.weight = (criterion.weight / weightSum) * 100.0;
		});
		console.log(JSON.parse(JSON.stringify(this.categoryInformation.criteria)));
	}
}
