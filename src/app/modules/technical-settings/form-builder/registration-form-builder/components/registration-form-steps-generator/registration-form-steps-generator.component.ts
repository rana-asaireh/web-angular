import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { RegistrationFormStep } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnChanges {
	@Input() isClickable = false;
	@Input() canAdd = false;
	@Input() numberOfSteps = 1;
	@Input() activeStepNumber = 0;
	@Input() formStepsArray!: FormArray;
	@Input() steps?: RegistrationFormStep[];
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();
	stepsNumberArray: number[] = [];
	stepTitleInput: DynamicInput = {
		key: 'title',
		label: '',
		placeholder: 'settings.form_builder.step_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			hideTopLabel: true,
		},
		validations: { exists: true },
	};
	stepTitleInputArray: DynamicInput[] = [];

	ngOnChanges(): void {
		this.generateNumberOfStepsArray();
	}

	generateNumberOfStepsArray(): void {
		this.stepsNumberArray = [...Array(this.numberOfSteps).keys()];
		this.stepTitleInputArray = this.stepsNumberArray.map(() => {
			return { ...this.stepTitleInput };
		});
	}

	addNewStep(): void {
		this.addStepClicked.emit();
		this.stepTitleInputArray.push({ ...this.stepTitleInput });
	}

	getStepFormGroup(index: number): FormGroup {
		return this.formStepsArray?.at(index) as FormGroup;
	}
}
