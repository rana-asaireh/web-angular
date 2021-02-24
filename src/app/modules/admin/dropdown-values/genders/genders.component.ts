import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-genders',
	templateUrl: './genders.component.html',
	styleUrls: ['./genders.component.scss'],
})
export class GendersComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.genders;

	constructor() {}

	ngOnInit(): void {}
}
