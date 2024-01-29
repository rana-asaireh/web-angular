import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-company-types',
	templateUrl: './company-types.component.html',
	styleUrls: ['./company-types.component.scss'],
})
export class CompanyTypesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.companyType;
}
