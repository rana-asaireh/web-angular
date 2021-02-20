import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-marital-statuses',
	templateUrl: './marital-statuses.component.html',
	styleUrls: ['./marital-statuses.component.scss'],
})
export class MaritalStatusesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.maritalStatuses;

	constructor() {}
	ngOnInit(): void {}
}
