import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-company-sizes',
	templateUrl: './company-sizes.component.html',
	styleUrls: ['./company-sizes.component.scss'],
})
export class CompanySizesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.companySize;
	dropdownValues = DROPDOWN_VALUES;
}
