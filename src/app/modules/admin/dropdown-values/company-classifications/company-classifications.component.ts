import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-company-classifications',
	templateUrl: './company-classifications.component.html',
	styleUrls: ['./company-classifications.component.scss'],
})
export class CompanyClassificationsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.companyClassification;
}
