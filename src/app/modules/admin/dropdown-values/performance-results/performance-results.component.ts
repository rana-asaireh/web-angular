import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-performance-results',
	templateUrl: './performance-results.component.html',
	styleUrls: ['./performance-results.component.scss'],
})
export class PerformanceResultsComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.PERFORMANCE_RESULT),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
