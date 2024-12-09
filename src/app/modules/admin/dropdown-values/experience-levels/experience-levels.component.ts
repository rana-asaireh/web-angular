import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-experience-levels',
	templateUrl: './experience-levels.component.html',
	styleUrls: ['./experience-levels.component.scss'],
})
export class ExperienceLevelsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.experienceLevels;
}
