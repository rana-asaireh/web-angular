import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-employee-compensation-and-benefit-form',
	templateUrl: './employee-compensation-and-benefit-form.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form.component.scss'],
})
export class EmployeeCompensationAndBenefitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	constructor() {}

	ngOnInit(): void {}
}
