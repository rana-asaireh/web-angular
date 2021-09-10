import { scrollTo } from '@shared/utilities/scroll-to';
import { Injectable } from '@angular/core';
import { AggregationBucket, Aggregations, Hit } from '@shared/models/elastic.model';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';

@Injectable({
	providedIn: 'root',
})
export class ProcessFiltersService {
	constructor() {}

	process(schema: FilterValueSchema[]): any {
		const params = {};
		schema.forEach((item: FilterValueSchema) => {
			const value = this.setupFilterValue(item.control, item.single, item.limit);
			if (value) {
				params[item.name] = value;
			}
		});
		return params;
	}

	setupFilterValue(control: any, single = false, limit = false): any {
		if (single) {
			if (control && !limit) {
				return control;
			}
		} else {
			if (control) {
				const controlValues = Object.keys(control).filter(
					(key: string) => control[key] && !key.includes('selectAll') && !key.includes('searchInput'),
				);
				if (controlValues?.length) {
					return controlValues;
				}
			}
		}
		return null;
	}

	parseResponse(params: { data: any; page: number; customFields?: {} }): any {
		const { data, page, customFields } = params;
		// flatten elastic response
		const applicantsList = data?.hits?.hits?.map((item: Hit) => {
			return {
				...item._source,
				_id: item._id,
				// append custom fields to response
				...customFields,
			};
		});
		// mimic paginated response from elastic response
		const responseData = {
			docs: applicantsList?.length ? applicantsList : [],
			page: page || 1,
			limit: 10,
			// TODO: convert limit to dynamic
			totalPages: (data?.hits?.total?.value || 10) / 10,
			totalDocs: data?.hits?.total?.value,
		};

		const filters: Filters = {};
		if (data?.aggregations) {
			// prepare filters aggregations
			Object.keys(data?.aggregations).forEach(key => {
				const item: Aggregations = data.aggregations[key];
				filters[key] = item.buckets?.map((bucket: AggregationBucket) => {
					return {
						_id: bucket.key,
						count: bucket.doc_count,
						value: {
							_id: bucket.key,
							job_seeker: bucket.value?.buckets[0]?.key,
						},
					};
				});
			});
		}
		// scroll to top on filters response
		scrollTo();
		return {
			// paginated response
			responseData,
			// aggregation filters data
			filters,
		};
	}
}
