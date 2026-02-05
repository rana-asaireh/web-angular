import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';
@Component({
	selector: 'hyr-company-types',
	templateUrl: './company-types.component.html',
	styleUrls: ['./company-types.component.scss'],
})
export class CompanyTypesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.companyType;
	dropdownValues = DROPDOWN_VALUES;
}
