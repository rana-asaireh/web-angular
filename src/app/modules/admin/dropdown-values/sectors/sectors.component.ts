import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-sectors',
	templateUrl: './sectors.component.html',
	styleUrls: ['./sectors.component.scss'],
})
export class SectorsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.sectors;

	constructor() {}

	ngOnInit(): void {}
}
