import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-specialties',
	templateUrl: './specialties.component.html',
	styleUrls: ['./specialties.component.scss'],
})
export class SpecialtiesComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.SPECIALTY),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
