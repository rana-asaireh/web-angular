import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	constructor() {}
	wizardSteps = [
		{ isDisabled: false, isActive: true },
		{ isDisabled: true, isActive: false },
		{ isDisabled: true, isActive: false },
	];
	ngOnInit(): void {}
}
