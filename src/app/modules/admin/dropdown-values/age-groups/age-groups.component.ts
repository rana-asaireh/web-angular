import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-age-groups',
	templateUrl: './age-groups.component.html',
	styleUrls: ['./age-groups.component.scss'],
})
export class AgeGroupsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.ageGroups;

	constructor() {}

	ngOnInit(): void {}
}
