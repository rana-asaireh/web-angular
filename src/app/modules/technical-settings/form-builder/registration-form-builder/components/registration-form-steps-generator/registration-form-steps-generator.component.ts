import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-registration-form-steps-generator',
	templateUrl: './registration-form-steps-generator.component.html',
	styleUrls: ['./registration-form-steps-generator.component.scss'],
})
export class RegistrationFormStepsGeneratorComponent implements OnChanges, OnInit {
	@Input() isClickable = false;
	@Input() canAdd = false;
	@Input() numberOfSteps = 1;
	@Input() activeStepNumber = 0;
	@Output() stepClicked = new EventEmitter<any>();
	@Output() addStepClicked = new EventEmitter<any>();
	stepsNumberArray: number[] = [];

	constructor() {}

	ngOnInit(): void {
		// let oldWindowWidth = window.innerWidth;
		// addEventListener('resize', () => {
		// 	const lines = document.querySelectorAll('#line') as any;
		// 	const newWidth = window.innerWidth;
		// 	if (lines.length && (oldWindowWidth > newWidth)) {
		// 		const cal = (oldWindowWidth - newWidth) * 0.248 + 'px';
		// 		for (let i = 0; i < lines.length; i++) {
		// 			lines[i].style.left = `calc(100% - 92px + ${cal})`;
		// 		}
		// 	}
		// 	oldWindowWidth = newWidth;
		// });
	}

	ngOnChanges(): void {
		this.generateNumberOfStepsArray();
	}

	generateNumberOfStepsArray(): void {
		this.stepsNumberArray = [...Array(this.numberOfSteps).keys()];
	}

	addNewStep(): void {
		this.addStepClicked.emit();
	}
}
