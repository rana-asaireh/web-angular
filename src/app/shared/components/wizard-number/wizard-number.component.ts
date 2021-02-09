import { Component, Input, OnInit } from '@angular/core';
import { Step } from '../../models/wizard-step.model';

@Component({
	selector: 'hyr-wizard-number',
	templateUrl: './wizard-number.component.html',
	styleUrls: ['./wizard-number.component.scss'],
})
export class WizardNumberComponent implements OnInit {
	@Input() steps: Step[] = [{ isDisabled: true, isActive: false }];

	constructor() {}

	ngOnInit(): void {}

	stepClicked(step: Step): void {
		console.log(step);
	}
}
