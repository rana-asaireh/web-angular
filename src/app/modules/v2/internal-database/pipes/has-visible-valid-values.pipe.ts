import { Pipe, PipeTransform } from '@angular/core';
import { InternalDatabaseFieldView } from '@shared/models/internal-database.model';

@Pipe({
	name: 'getVisibleValidValues',
	pure: true,
})
export class GetVisibleValidValues implements PipeTransform {
	transform(internalDatabaseFieldsValue: any, internalDatabaseFieldView: InternalDatabaseFieldView): string[] {
		return internalDatabaseFieldsValue?.[internalDatabaseFieldView.parentKey || '']?.filter(
			(field: any) => field?.[internalDatabaseFieldView.key],
		);
	}
}
