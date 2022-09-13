import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Injectable({
	providedIn: 'root',
})
export class DynamicFilterService {
	constructor(private http: HttpClient) {}

	getFilterFields(searchData: ElasticResponse): Observable<any> {
		return this.http.get(`${apiPaths.filters.getDynamicSearchableFields}`).pipe(
			map((searchableFields: any) => {
				// duplicate date field if its date range
				searchableFields.forEach((field: DynamicInput, index: number) => {
					if (
						field.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE &&
						!field.key.endsWith('-to') &&
						!field.key.endsWith('-from')
					) {
						searchableFields.splice(index + 1, 0, {
							...field,
							key: `${field.key}-to`,
							type: INPUT_BUILDER_TYPES.DATE,
						});
						field.type = INPUT_BUILDER_TYPES.DATE;
						field.key = `${field.key}-from`;
					}
				});

				searchableFields.forEach((field: DynamicInput) => {
					if (
						field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES ||
						field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
						field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
					) {
						field.options = this.getElasticFieldOptions({ elasticData: searchData, field });
					}

					if (
						field.config?.show_filter_as &&
						field.config?.show_filter_as !== EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE
					) {
						field.type = field.config?.show_filter_as;
						if (field.config?.show_filter_as === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) {
							field.config = {
								...field.config,
								checkboxListClasses: 'flex-column filter-style-wrapper',
							};
						}
						if (field.config?.show_filter_as === INPUT_BUILDER_TYPES.PHONE) {
							field.config = {
								...field.config,
								acceptMultiplePhoneControl: true,
							};
						}
					}
				});
				return searchableFields;
			}),
		);
	}

	getElasticFieldOptions(data: { elasticData: ElasticResponse; field: DynamicInput }): any {
		if (!data.elasticData.aggregations) {
			return [];
		}
		return data.elasticData.aggregations[data.field.key]?.buckets.map((bucket: AggregationBucket) => {
			return {
				_id: bucket.key,
				key: bucket.key,
				option:
					data.field.config?.show_filter_as === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
						? bucket.key
						: bucket.value?.buckets[0]?.key,
				label: bucket.value?.buckets[0]?.key,
				count: bucket.doc_count,
			};
		});
	}

	isThereSharedElements(arr1: string[], arr2: string[]): boolean {
		if (arr1 && arr2) {
			return arr1.some(item => arr2.includes(item));
		}
		return false;
	}
}
