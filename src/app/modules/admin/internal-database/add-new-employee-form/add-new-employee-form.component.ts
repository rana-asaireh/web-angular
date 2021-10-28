import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-add-new-employee-form',
	templateUrl: './add-new-employee-form.component.html',
	styleUrls: ['./add-new-employee-form.component.scss'],
})
export class AddNewEmployeeFormComponent implements OnInit {
	form: FormGroup = new FormGroup({});

	constructor() {}

	ngOnInit(): void {}
}
