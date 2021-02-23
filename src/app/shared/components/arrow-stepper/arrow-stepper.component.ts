import { Component, Input, OnInit } from '@angular/core';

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
	constructor() {}

	ngOnInit(): void {
		console.log(this.activeStepIndex);
	}
}
