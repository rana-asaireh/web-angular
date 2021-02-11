import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Step } from '../../models/wizard-step.model';

@Component({
	selector: 'hyr-wizard-number',
	templateUrl: './wizard-number.component.html',
	styleUrls: ['./wizard-number.component.scss'],
})
export class WizardNumberComponent implements OnInit {
	@Input() steps: Step[] = [{ isDisabled: true, isActive: false }];
	@Output() stepClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	stepActivated(index: number, step: Step): void {
		console.log(index);
		this.stepClicked.emit({ index, step });
	}
}
