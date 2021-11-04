import { Component, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES } from '@shared/constants';
import { ApiPaths } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-products',
	templateUrl: './products.component.html',
	styleUrls: ['./products.component.scss'],
})
export class ProductsComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: apiPaths.admin.dropdownValues.dropdown.replace('{type}', DROPDOWN_VALUES.PRODUCT),
		update: '',
	};

	constructor() {}

	ngOnInit(): void {}
}
