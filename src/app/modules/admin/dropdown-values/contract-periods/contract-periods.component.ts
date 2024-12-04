import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-contract-periods',
	templateUrl: './contract-periods.component.html',
	styleUrls: ['./contract-periods.component.scss'],
})
export class ContractPeriodsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.contract_periods;
}
