import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-marital-statuses',
	templateUrl: './marital-statuses.component.html',
	styleUrls: ['./marital-statuses.component.scss'],
})
export class MaritalStatusesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.maritalStatuses;
}
