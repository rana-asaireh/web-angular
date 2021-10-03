import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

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

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCommentsToCategoryForm();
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
			},
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.comments));
	}

	prepareCategoryInformation(): void {
		this.categoryInformation.categoryId = this.category._id;
		this.categoryInformation.categoryWeight = this.category.weight;
		this.categoryInformation.criteria = (this.category.criteria as any[]).map(criterion => {
			return { id: criterion._id, weight: criterion.weight, value: 0, type: criterion.type };
		});
	}

	criterionValueChanged(event: { id: string; value: number }): void {
		const criterionToUpdate = this.categoryInformation.criteria.find(criterion => criterion.id === event.id);
		if (criterionToUpdate) {
			criterionToUpdate.value = event.value;
			this.calculateCategoryScore();
		}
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
}
