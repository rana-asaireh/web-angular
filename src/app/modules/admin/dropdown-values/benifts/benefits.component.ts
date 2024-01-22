import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTIONS_ROUTES, IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
@Component({
	selector: 'hyr-benefits',
	templateUrl: './benefits.component.html',
	styleUrls: ['./benefits.component.scss'],
})
export class BenefitsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.benefits;
	extraFields: DynamicInput[] = [];
	isIconCard = false;

	constructor(private route: Router) {}

	ngOnInit(): void {
		if (this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_POST)) {
			this.isIconCard = true;
			this.extraFields.push(this.addIconInputToJobPost());
		}
	}

	addIconInputToJobPost(): DynamicInput {
		return {
			key: 'icon',
			type: INPUT_BUILDER_TYPES.UPLOAD,
			label: 'settings.dropdown_values.icon',
			config: { extensions: IMAGE_EXTENSIONS, accept: 'image/*' },
		};
	}
}
