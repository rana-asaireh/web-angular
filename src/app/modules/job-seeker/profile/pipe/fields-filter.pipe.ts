import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'fieldsFilter',
})
export class FieldsFilterPipe implements PipeTransform {
	transform(value: any[]): any[] {
		return value.filter((item: { key: string; value: { existed: boolean } }) => item.value.existed);
	}
}
