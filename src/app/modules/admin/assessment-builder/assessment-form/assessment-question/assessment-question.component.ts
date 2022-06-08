import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { AssessmentQuestion } from '@shared/models/assessment.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-assessment-question',
	templateUrl: './assessment-question.component.html',
	styleUrls: ['./assessment-question.component.scss'],
})
export class AssessmentQuestionComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() index = 0;
	@Input() isEditMode = false;
	@Input() questionData!: AssessmentQuestion;
	formGroup: FormGroup = new FormGroup({});
	nameInput: DynamicInput | undefined;
	timeInput: DynamicInput | undefined;
	weightInput: DynamicInput | undefined;
	availableInputTypes = [INPUT_BUILDER_TYPES.SINGLE_CHOICES];
	constructor() {}

	ngOnInit(): void {
		this.formGroup = this.questions.at(this.index) as FormGroup;
		this.initializeInputs();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.questionData) {
			this.formGroup.patchValue({
				title: this.questionData.title,
				time: this.questionData.time,
				weight: this.questionData.weight,
			});
		}
	}

	initializeInputs(): void {
		this.nameInput = {
			key: 'title',
			label: 'assessment_builder.assessment.question.title',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		};
		this.timeInput = {
			key: 'time',
			label: 'assessment_builder.assessment.question.time',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
			},
		};
		this.weightInput = {
			key: 'weight',
			label: 'assessment_builder.assessment.question.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
			},
		};
	}

	get questions(): FormArray {
		return this.form.controls.questions as FormArray;
	}
}
