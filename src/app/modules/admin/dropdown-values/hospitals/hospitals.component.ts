import { Component } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-hospitals',
	templateUrl: './hospitals.component.html',
	styleUrls: ['./hospitals.component.scss'],
})
export class HospitalsComponent {
	apiPathsObject = apiPaths.admin.dropdownValues.hospital;
	hospital = DROPDOWN_VALUES.HOSPITAL;
	extraFields: DynamicInput[] = [
		{
			key: 'email',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'settings.dropdown_values.email',
			validations: {
				exists: true,
				isEmail: true,
			},
		},
	];
}
