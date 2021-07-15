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
	@Input() highlightedStep = -1;
	@Input() clickable = false;
	@Output() stepSelected = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}

	setActiveStep(step: any, index: number): void {
		this.highlightedStep = index;
		step.index = index;
		this.stepSelected.emit(step);
	}
}
