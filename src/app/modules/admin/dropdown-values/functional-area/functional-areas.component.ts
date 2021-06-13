import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-functional-areas',
	templateUrl: './functional-areas.component.html',
	styleUrls: ['./functional-areas.component.scss'],
})
export class FunctionalAreasComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.functionalAreas;

	constructor() {}

	ngOnInit(): void {}
}
