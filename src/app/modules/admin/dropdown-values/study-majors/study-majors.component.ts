import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
@Component({
	selector: 'hyr-study-majors',
	templateUrl: './study-majors.component.html',
	styleUrls: ['./study-majors.component.scss'],
})
export class StudyMajorsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.studyMajors;
}
