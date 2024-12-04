import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-education-levels',
	templateUrl: './education-levels.component.html',
	styleUrls: ['./education-levels.component.scss'],
})
export class EducationLevelsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.educationLevels;
}
