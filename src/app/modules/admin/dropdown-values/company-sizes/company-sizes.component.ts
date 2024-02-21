import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-company-sizes',
	templateUrl: './company-sizes.component.html',
	styleUrls: ['./company-sizes.component.scss'],
})
export class CompanySizesComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.companySize;
}
