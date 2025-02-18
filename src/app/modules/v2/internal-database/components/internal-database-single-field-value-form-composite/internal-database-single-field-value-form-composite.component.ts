import { Component, Input } from '@angular/core';
import { InternalDatabaseFieldView } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-internal-database-single-field-value-form-composite',
	templateUrl: './internal-database-single-field-value-form-composite.component.html',
	styleUrls: ['./internal-database-single-field-value-form-composite.component.scss'],
})
export class InternalDatabaseSingleFieldValueFormCompositeComponent {
	@Input() internalDatabaseFieldView!: InternalDatabaseFieldView;
	@Input() internalDatabaseFieldsValue: any;
}
