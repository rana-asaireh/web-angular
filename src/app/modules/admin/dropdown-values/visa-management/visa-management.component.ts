import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-visa-management',
	templateUrl: './visa-management.component.html',
	styleUrls: ['./visa-management.component.scss'],
})
export class VisaManagementComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.visaManagement;
	constructor() {}

	ngOnInit(): void {}
}
