import { Component, Input } from '@angular/core';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';

@Component({
	selector: 'hyr-internal-data-hub-composite-field-value',
	templateUrl: './internal-data-hub-composite-field-value.component.html',
	styleUrls: ['./internal-data-hub-composite-field-value.component.scss'],
})
export class InternalDataHubSingleFieldValueFormCompositeComponent {
	@Input() InternalDataHubFieldView!: InternalDataHubFieldView;
	@Input() internalDataHubFieldsValue!: any;
}
