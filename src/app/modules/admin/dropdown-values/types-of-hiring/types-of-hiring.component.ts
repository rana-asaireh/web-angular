import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-types-of-hiring',
	templateUrl: './types-of-hiring.component.html',
	styleUrls: ['./types-of-hiring.component.scss'],
})
export class TypesOfHiringComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.typesOfHiring;

	constructor() {}

	ngOnInit(): void {}
}
