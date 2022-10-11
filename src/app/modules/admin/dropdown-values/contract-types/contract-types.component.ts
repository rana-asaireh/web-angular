import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-contract-types',
	templateUrl: './contract-types.component.html',
	styleUrls: ['./contract-types.component.scss'],
})
export class ContractTypesComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.contract_types;
	constructor() {}

	ngOnInit(): void {}
}
