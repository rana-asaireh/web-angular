import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTIONS_ROUTES, IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-sectors',
	templateUrl: './sectors.component.html',
	styleUrls: ['./sectors.component.scss'],
})
export class SectorsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.sectors;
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
			validations: {
				exists: false,
			},
			config: { extensions: IMAGE_EXTENSIONS, accept: 'image/*' },
		};
	}
}
