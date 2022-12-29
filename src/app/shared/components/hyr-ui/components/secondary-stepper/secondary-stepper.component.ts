import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';

@Component({
	selector: 'hyr-secondary-stepper',
	templateUrl: './secondary-stepper.component.html',
	styleUrls: ['./secondary-stepper.component.scss'],
})
export class secondaryStepperComponent implements OnChanges {
	@Input() steps?: { name: string }[];
	@Input() title = '';
	@Input() highlightedStep = -1;
	@Input() clickableUpToIndex = -1;
	@Input() clickable = false;
	@Output() stepSelected = new EventEmitter();
	constructor() {}
	ngOnChanges(): void {
		console.log(this.steps);
	}
	setActiveStep(step: any, index: number): void {
		this.highlightedStep = index;
		step.index = index;
		this.stepSelected.emit(step);
	}
}
