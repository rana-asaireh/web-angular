import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-edit-employee-form',
	templateUrl: './edit-employee-form.component.html',
	styleUrls: ['./edit-employee-form.component.scss'],
})
export class EditEmployeeFormComponent implements OnInit {
	form: FormGroup = new FormGroup({});

	constructor() {}

	ngOnInit(): void {}
}
