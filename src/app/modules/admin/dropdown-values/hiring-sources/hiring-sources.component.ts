import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-hiring-sources',
	templateUrl: './hiring-sources.component.html',
	styleUrls: ['./hiring-sources.component.scss'],
})
export class HiringSourcesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.hiringSources;
}
