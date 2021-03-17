import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-arrow-stepper',
	templateUrl: './arrow-stepper.component.html',
	styleUrls: ['./arrow-stepper.component.scss'],
})
export class ArrowStepperComponent implements OnInit {
	@Input() subTitle = '';
	@Input() size = 'lg';
	@Input() activatePrevious = false;
	@Input() activeStepIndex = -1;
	@Input() steps: any;
	@Input() clickable = false;

	@Output() stepSelected = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}

	setActiveStep(step: number): void {
		this.activeStepIndex = step;
		this.stepSelected.emit(step);
	}
}
