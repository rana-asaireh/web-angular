import { Component, Input, OnInit } from '@angular/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobSubmitField } from '@shared/models/job-submit.model';

@Component({
	selector: 'hyr-job-submit-v2-field-label-and-visibility-toggle',
	templateUrl: './job-submit-v2-field-label-and-visibility-toggle.component.html',
	styleUrls: ['./job-submit-v2-field-label-and-visibility-toggle.component.scss'],
})
export class JobSubmitV2FieldLabelAndVisibilityToggleComponent implements OnInit {
	@Input() schema!: JobSubmitField;
	visibilitySchema?: DynamicInput;
	hideTopLabel = false;
	constructor() {}

	ngOnInit(): void {
		this.visibilitySchema = {
			key: `is${this.schema.key}Visible`,
			label: 'man_power_plan.visibility',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: false,
			config: {
				labelClasses: 'mx-0 ',
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		};
	}
}
