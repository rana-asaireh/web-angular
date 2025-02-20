import { Component, Input } from '@angular/core';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';

@Component({
	selector: 'hyr-internal-data-hub-single-field-value-form-composite',
	templateUrl: './internal-data-hub-single-field-value-form-composite.component.html',
	styleUrls: ['./internal-data-hub-single-field-value-form-composite.component.scss'],
})
export class InternalDataHubSingleFieldValueFormCompositeComponent {
	@Input() InternalDataHubFieldView!: InternalDataHubFieldView;
	@Input() internalDataHubFieldsValue!: any;
}
