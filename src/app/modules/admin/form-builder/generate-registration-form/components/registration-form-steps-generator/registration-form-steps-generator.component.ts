import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnInit, OnChanges {
	@Input() stepsNumber = 1;
	@Input() isClickable = false;
	@Input() canAdd = false;
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();
	stepsLimit = 10;
	formSteps: number[] = [];

	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.generateStepsNumbersArray();
	}

	generateStepsNumbersArray(): void {
		this.formSteps = [...Array(this.stepsNumber).keys()];
	}

	addNewStep(): void {
		this.addStepClicked.emit();
	}
}
