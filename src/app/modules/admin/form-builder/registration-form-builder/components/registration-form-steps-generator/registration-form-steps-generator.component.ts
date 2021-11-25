import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnInit {
	@Input() isClickable = false;
	@Input() canAdd = false;
	// TODO :: add type
	@Input() formSteps: any = [];
	@Input() activeStepNumber = 1;
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	addNewStep(): void {
		this.addStepClicked.emit();
	}
}
