import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-hiring-sources',
	templateUrl: './hiring-sources.component.html',
	styleUrls: ['./hiring-sources.component.scss'],
})
export class HiringSourcesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.hiringSources;

	constructor() {}

	ngOnInit(): void {}
}
