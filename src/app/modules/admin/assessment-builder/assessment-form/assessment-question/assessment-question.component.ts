import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { AssessmentQuestion } from '@shared/models/assessment.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-assessment-question',
	templateUrl: './assessment-question.component.html',
	styleUrls: ['./assessment-question.component.scss'],
})
export class AssessmentQuestionComponent implements OnInit, AfterViewInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() index = 0;
	@Input() totalQuestions = 0;
	@Input() questionData!: AssessmentQuestion;
	@Output() deleteClicked: EventEmitter<number> = new EventEmitter<number>();
	questionsFormGroup: FormGroup = new FormGroup({});
	nameInput: DynamicInput | undefined;
	timeInput: DynamicInput | undefined;
	weightInput: DynamicInput | undefined;
	availableInputTypes = [INPUT_BUILDER_TYPES.SINGLE_CHOICES];

	constructor() {}

	ngOnInit(): void {
		this.questionsFormGroup = this.questions.at(this.index) as FormGroup;
		this.initializeInputs();
	}

	get questions(): FormArray {
		return this.formGroup.controls.questions as FormArray;
	}

	ngAfterViewInit(): void {
		if (this.questionData?._id) {
			this.questionsFormGroup.patchValue({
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
			label: 'assessment_builder.assessment.question.time_new',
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
}
