import { Component, Input } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InternalDatabaseFieldView } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-internal-database-single-field-value',
	templateUrl: './internal-database-single-field-value.component.html',
	styleUrls: ['./internal-database-single-field-value.component.scss'],
})
export class InternalDatabaseSingleFieldValueComponent {
	@Input() internalDatabaseFieldView!: InternalDatabaseFieldView;
	@Input() internalDatabaseFieldsValue: any;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;
	constructor() {}
}
