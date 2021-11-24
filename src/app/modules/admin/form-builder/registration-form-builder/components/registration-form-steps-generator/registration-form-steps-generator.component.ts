import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnInit {
	@Input() stepsNumber = 1;
	@Input() isClickable = false;
	@Input() canAdd = false;
	// TODO :: add type
	@Input() formSteps: any = [];
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();
	stepsLimit = 10;

	constructor() {}

	ngOnInit(): void {}

	addNewStep(): void {
		this.addStepClicked.emit();
	}
}
