import { Pipe, PipeTransform } from '@angular/core';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';

@Pipe({
	name: 'getVisibleValidValues',
	pure: true,
})
export class GetVisibleValidValues implements PipeTransform {
	transform(internalDataHubFieldsValue: any, internalDataHubFieldView: InternalDataHubFieldView): string[] {
		return internalDataHubFieldsValue?.[internalDataHubFieldView.parentKey || '']?.filter(
			(field: any) => field?.[internalDataHubFieldView.key],
		);
	}
}
