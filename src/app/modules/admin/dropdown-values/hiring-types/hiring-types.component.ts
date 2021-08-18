import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-hiring-types',
	templateUrl: './hiring-types.component.html',
	styleUrls: ['./hiring-types.component.scss'],
})
export class HiringTypesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.typesOfHiring;

	constructor() {}

	ngOnInit(): void {}
}
