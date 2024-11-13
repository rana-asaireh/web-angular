import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-departments',
	templateUrl: './departments.component.html',
	styleUrls: ['./departments.component.scss'],
})
export class DepartmentsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.departments;
}
