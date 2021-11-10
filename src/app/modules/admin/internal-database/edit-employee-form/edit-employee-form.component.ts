import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-edit-employee-form',
	templateUrl: './edit-employee-form.component.html',
	styleUrls: ['./edit-employee-form.component.scss'],
})
export class EditEmployeeFormComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	isEditMode = false;

	constructor(private router: Router) {}

	ngOnInit(): void {
		this.isEditMode = this.router.url.includes('edit');
	}
}
