import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-secondary-stepper',
	templateUrl: './secondary-stepper.component.html',
	styleUrls: ['./secondary-stepper.component.scss'],
})
export class secondaryStepperComponent {
	@Input() steps?: { levelName: string; unitName?: string }[];
	@Input() title = '';
	@Input() highlightedStep = -1;
	@Input() clickableUpToIndex = -1;
	@Input() clickable = false;
	@Output() stepSelected = new EventEmitter();

	setActiveStep({ index }: { index: number }): void {
		this.highlightedStep = index;
		this.stepSelected.emit({ index });
	}
}
