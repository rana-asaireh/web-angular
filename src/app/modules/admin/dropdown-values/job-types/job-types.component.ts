import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-job-types',
	templateUrl: './job-types.component.html',
	styleUrls: ['./job-types.component.scss'],
})
export class JobTypesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.jobTypes;
}
