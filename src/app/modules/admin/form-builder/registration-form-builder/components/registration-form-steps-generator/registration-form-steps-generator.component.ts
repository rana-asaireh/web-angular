import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RegistrationFormStep } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnInit {
	@Input() isClickable = false;
	@Input() canAdd = false;
	@Input() formSteps: RegistrationFormStep[] = [];
	@Input() activeStepNumber = 1;
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	addNewStep(): void {
		this.addStepClicked.emit();
	}
}
