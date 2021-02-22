import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-education-levels',
	templateUrl: './education-levels.component.html',
	styleUrls: ['./education-levels.component.scss'],
})
export class EducationLevelsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.educationLevels;

	constructor() {}

	ngOnInit(): void {}
}
