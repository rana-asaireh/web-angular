import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-departments',
	templateUrl: './departments.component.html',
	styleUrls: ['./departments.component.scss'],
})
export class DepartmentsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.departments;

	constructor() {}

	ngOnInit(): void {}
}
