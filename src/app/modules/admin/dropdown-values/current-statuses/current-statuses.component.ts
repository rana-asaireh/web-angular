import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-current-statuses',
	templateUrl: './current-statuses.component.html',
	styleUrls: ['./current-statuses.component.scss'],
})
export class CurrentStatusesComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.CURRENT_STATUS),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
