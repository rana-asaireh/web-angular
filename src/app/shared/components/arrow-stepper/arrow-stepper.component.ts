import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-arrow-stepper',
	templateUrl: './arrow-stepper.component.html',
	styleUrls: ['./arrow-stepper.component.scss'],
})
export class ArrowStepperComponent implements OnInit {
	@Input() subTitle = '';
	@Input() steps: any;
	constructor() {}

	ngOnInit(): void {}
}
