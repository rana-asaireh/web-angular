import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-categories',
	templateUrl: './categories.component.html',
	styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.CATEGORY),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
