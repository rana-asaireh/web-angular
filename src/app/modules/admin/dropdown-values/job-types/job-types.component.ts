import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-types',
	templateUrl: './job-types.component.html',
	styleUrls: ['./job-types.component.scss'],
})
export class JobTypesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.job_types;

	constructor() {}

	ngOnInit(): void {}
}
