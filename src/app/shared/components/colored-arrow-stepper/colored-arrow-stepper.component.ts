import { Component, OnInit, Input } from '@angular/core';

@Component({
	selector: 'hyr-colored-arrow-stepper',
	templateUrl: './colored-arrow-stepper.component.html',
	styleUrls: ['./colored-arrow-stepper.component.scss'],
})
export class ColoredArrowStepperComponent implements OnInit {
	@Input() steps: any[] = [];

	constructor() {}

	ngOnInit(): void {}

	getClassName(index: number): string {
		if (this.steps[index].status === 'approved') {
			return 'bg-success';
		} else if (this.steps[index].status === 'rejected') {
			return 'bg-danger';
		}
		return 'bg-primary-300';
	}
}
