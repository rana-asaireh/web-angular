import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
@Component({
	selector: 'hyr-visa-management',
	templateUrl: './visa-management.component.html',
	styleUrls: ['./visa-management.component.scss'],
})
export class VisaManagementComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.visaManagement;
}
