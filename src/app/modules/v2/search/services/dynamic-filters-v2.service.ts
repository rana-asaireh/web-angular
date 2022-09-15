import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Aggregations } from '@shared/models/elastic.model';

@Injectable({
	providedIn: 'root',
})
export class DynamicFiltersV2Service {
	allAggregations: Aggregations[] = [];
	filterSelectedItems: any[] = [];
	latestActiveFilter = '';

	constructor(private http: HttpClient) {}

	getFilterFields(): Observable<any> {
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
						field.options = this.getElasticFieldOptions({ elasticData: field });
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

	getElasticFieldOptions(data: { elasticData: DynamicInput }): any {
		if (!data.elasticData) {
			return [];
		}
		return data.elasticData?.options?.map((bucket: any) => {
			return {
				_id: bucket._id,
				key: bucket.key,
				option: bucket.option,
				label: bucket.label,
				count: bucket.count,
			};
		});
	}

	isThereSharedElements(arr1: string[], arr2: string[]): boolean {
		if (arr1 && arr2) {
			return arr1.some(item => arr2.includes(item));
		}
		return false;
	}

	setCachedAggregations(allAggregations: any) {
		this.allAggregations = allAggregations;
	}

	getCachedAggregations() {
		return this.allAggregations;
	}

	setLatestActiveFilter(filterKey: string) {
		this.latestActiveFilter = filterKey;
	}

	// setFilterSelectedItems(option: { key: string; value: string; type: string }) {
	// 	if (this.filterSelectedItems.length === 0) {
	// 		this.filterSelectedItems.push(option);
	// 		return;
	// 	}

	// 	const existOption = this.filterSelectedItems.find(obj => {
	// 		return obj.value === option.value;
	// 	});
	// 	existOption
	// 		? this.filterSelectedItems.splice(this.filterSelectedItems.indexOf(existOption), 1)
	// 		: this.filterSelectedItems.push(option);
	// }

	// getSelectedItems() {
	// 	return this.filterSelectedItems;
	// }

	// findOptionKey(key: string) {
	// 	if (this.filterSelectedItems.length > 0) {
	// 		return this.filterSelectedItems.find(obj => {
	// 			return obj.key === key;
	// 		});
	// 	} else {
	// 		return false;
	// 	}
	// }
}
