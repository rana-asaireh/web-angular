import { Component, Input } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ExtraFieldValue } from '@shared/models/extra-field.model';

@Component({
	selector: 'hyr-extra-field-value',
	templateUrl: './extra-field-value.component.html',
	styleUrls: ['./extra-field-value.component.scss'],
})
export class ExtraFieldValueComponent {
	@Input() extraFieldValue!: ExtraFieldValue;
	@Input() classes?: string;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;
}
