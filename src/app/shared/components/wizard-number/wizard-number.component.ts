import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Step } from '@shared/models/wizard-step.model';

@Component({
	selector: 'hyr-wizard-number',
	templateUrl: './wizard-number.component.html',
	styleUrls: ['./wizard-number.component.scss'],
})
export class WizardNumberComponent {
	@Input() steps: Step[] = [{ isDisabled: true, isActive: false }];
	@Input() formValidity = false;
	@Input() activeStep = 1;
	@Output() stepClicked = new EventEmitter<any>();

	stepActivated(index: number, step: Step): void {
		this.stepClicked.emit({ index, step });
	}
}
