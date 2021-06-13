import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-visa-statuses',
	templateUrl: './visa-statuses.component.html',
	styleUrls: ['./visa-statuses.component.scss'],
})
export class VisaStatusesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.visaStatuses;
	constructor() {}
	ngOnInit(): void {}
}
