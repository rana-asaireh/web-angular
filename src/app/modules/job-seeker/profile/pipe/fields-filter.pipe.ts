import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'fieldsFilter',
})
export class FieldsFilterPipe implements PipeTransform {
	/**
	 * filter profile section fields based on the profile section schema, return section fields that are already defined in the api
	 * @param array value array of fields
	 * @returns array filtered section fields
	 */
	transform(value: any[]): any[] {
		return value.filter((item: { key: string; value: { existed: boolean } }) => item.value.existed);
	}
}
