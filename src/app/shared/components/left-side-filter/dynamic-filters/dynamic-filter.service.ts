import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class DynamicFilterService {
	constructor(private http: HttpClient) {}

	getFilterFields(): Observable<any> {
		return this.http.get(`${apiPaths.filters.getDynamicSearchableFields}`).pipe(
			map((searchableFields: any) => {
				let formattedFields: DynamicInput[] = [];
				formattedFields = searchableFields.map((field: DynamicInput, index: number) => {
					if (field.type === EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE) {
						// TODO:: validation make its min date more than min date
						searchableFields.splice(index + 1, 0, {
							...field,
							key: `${field.key}_to`,
							type: INPUT_BUILDER_TYPES.DATE,
						});
						field.type = INPUT_BUILDER_TYPES.DATE;
						field.key = `${field.key}_from`;
					}
					if (field.config?.show_filter_as) {
						field.type = field.config?.show_filter_as;
					}
					return field;
				});
				console.log('data', formattedFields);
				return formattedFields;
			}),
		);
	}

	isThereSharedElements(arr1: string[], arr2: string[]): boolean {
		if (arr1 && arr2) {
			return arr1.some(item => arr2.includes(item));
		}
		return false;
	}
}
