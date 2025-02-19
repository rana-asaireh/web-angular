import { Component, Input } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';

@Component({
	selector: 'hyr-internal-data-hub-single-field-value',
	templateUrl: './internal-data-hub-single-field-value.component.html',
	styleUrls: ['./internal-data-hub-single-field-value.component.scss'],
})
export class InternalDataHubSingleFieldValueComponent {
	@Input() InternalDataHubFieldView!: InternalDataHubFieldView;
	@Input() internalDataHubFieldsValue: any;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;
	constructor() {}
}
