import { FormGroup } from '@angular/forms';
import { Injectable } from '@angular/core';
import { AggregationBucket, Aggregations, Hit } from '@shared/models/elastic.model';
import { FilterAccordionSection, Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { ActivatedRoute, Router } from '@angular/router';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class ProcessFiltersService {
	allAggregations: Filters = {};
	elasticKeyMapper = {
		country: 'countries',
		city: 'cities',
		sector: 'sectors',
	};

	constructor(private route: ActivatedRoute, private router: Router) {}

	processFilters(schema: FilterValueSchema[], onLoad = false, selectedCheckboxes = {}, keepUrl = false): any {
		let queryParams = {};
		schema?.forEach((item: FilterValueSchema) => {
			const value = this.setupFilterValue(item.control, item.single, item.limit);
			if (value && item.isDate) {
				queryParams[item.name] = yearMonthDay(value);
			} else if (value && item.name === 'recommended') {
				queryParams[item.name] = value === 'yes';
			} else if (value) {
				queryParams[item.name] = value;
			}
		});
		if (onLoad) {
			queryParams = {
				...queryParams,
				...this.route.snapshot.queryParams,
			};
			if (keepUrl) {
				this.setupURLFilters(queryParams, schema, selectedCheckboxes);
			}
		} else {
			this.setupURLFilters(queryParams, schema, selectedCheckboxes);
		}
		return queryParams;
	}

	// assign filters values to the url above
	setupURLFilters(queryParams = {}, schema: FilterValueSchema[], selectedCheckboxes = {}): void {
		const params = {};
		// detect url query parameter that not still existed in filter
		Object.keys(this.route.snapshot.queryParams).forEach((key: string) => {
			if (schema?.find((schemaItem: FilterValueSchema) => schemaItem?.name === key) && !queryParams[key]) {
				params[key] = null;
			}
		});

		// merge null paramters with existed ones in one object
		queryParams = {
			...params,
			...queryParams,
			...selectedCheckboxes,
		};

		// manipulate url query paramters
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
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

	parseResponse(params: { data: any; page: number; customFields?: {}; limit?: number }, filterSections?: any[]): any {
		const { data, page, customFields, limit } = params;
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
			limit: limit || 10,
			// TODO: convert limit to dynamic
			totalPages: (data?.hits?.total?.value || 10) / 10,
			totalDocs: data?.hits?.total?.value,
		};

		const filters: Filters = {};
		if (data?.aggregations) {
			// prepare filters aggregations
			Object.keys(data?.aggregations).forEach(key => {
				// get section key from filter sections based on elasticSearchKey property, if there is no property, take aggregation key
				const section = filterSections?.find(sectionObject => sectionObject.mapperKey === key);
				const item: Aggregations = data.aggregations[key];
				if (item.value) {
					filters[section?.key || key] = item.value.buckets?.map((bucket: AggregationBucket) => {
						return {
							_id: bucket.key,
							count: bucket.doc_count,
							value: {
								_id: bucket.key,
								job_seeker: bucket.value?.buckets[0]?.key,
							},
						};
					});
				} else {
					filters[section?.key || key] = item.buckets?.map((bucket: AggregationBucket) => {
						return {
							_id: bucket.key,
							count: bucket.doc_count,
							value: {
								_id: bucket.key,
								job_seeker: bucket.value?.buckets[0]?.key,
							},
						};
					});
				}
			});
		}

		if (data?.all_aggregations?.aggregations) {
			// prepare filters aggregations
			Object.keys(data?.all_aggregations?.aggregations || {})?.forEach(key => {
				// get section key from filter sections based on elasticSearchKey property, if there is no property, take aggregation key
				const section = filterSections?.find(sectionObject => sectionObject.mapperKey === key);
				const item: Aggregations = data?.all_aggregations?.aggregations[key];
				this.allAggregations[section?.key || key] = item.buckets?.map((bucket: AggregationBucket) => {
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

		return {
			// paginated response
			responseData,
			// aggregation filters data
			filters,
		};
	}

	getElasticFilterKey(key: string): string {
		return this.elasticKeyMapper[key];
	}

	getAllAggregations(): Filters {
		return this.allAggregations;
	}

	patchPreviousFilters(
		formGroup: FormGroup,
		filters: any,
		filterSections: FilterAccordionSection[],
		isOnLoad = false,
		selectedCheckboxes: any = {},
	): void {
		setTimeout(() => {
			formGroup.patchValue(filters);
			if (isOnLoad) {
				// filter initial url paramters in case of all jobs
				Object.keys(formGroup.controls).forEach((key: string) => {
					const section = filterSections.find(
						(filterSection: FilterAccordionSection) => filterSection.key === key,
					);

					if (section) {
						if ((section as any).isRange) {
							const fromValue = this.route.snapshot.queryParams[`${section.key}_from`];
							const toValue = this.route.snapshot.queryParams[`${section.key}_to`];
							const rangeControl = formGroup.get(section.key);
							if (fromValue && rangeControl) {
								rangeControl.setValue({ from: fromValue, to: rangeControl.value?.to });
							}
							if (toValue && rangeControl) {
								rangeControl.setValue({ from: rangeControl.value?.from, to: toValue });
							}
						} else if (section.isDateRange) {
							const dateFromValue = this.route.snapshot.queryParams[`${section.key}_from`];
							const dateToValue = this.route.snapshot.queryParams[`${section.key}_to`];
							if (dateFromValue) {
								formGroup
									.get(section.key)
									?.get('from')
									?.patchValue(generateDateObject(new Date(dateFromValue), true));
							}
							if (dateToValue) {
								formGroup
									.get(section.key)
									?.get('to')
									?.patchValue(generateDateObject(new Date(dateToValue), true));
							}
						} else if (this.route.snapshot.queryParams[section.key]) {
							if (section.type === 'accordion' || section.type === 'subSection') {
								const filterItems: FormGroup = formGroup.get(key) as FormGroup;
								if (Array.isArray(this.route.snapshot.queryParams[section.key])) {
									this.route.snapshot.queryParams[section.key]?.forEach((param: string) => {
										if (filterItems.controls[param]) {
											filterItems.controls[param].patchValue(true);
										}
									});
								} else {
									formGroup
										.get(key)
										?.get(this.route.snapshot.queryParams[section.key])
										?.patchValue(true);
								}
							} else {
								let value = this.route.snapshot.queryParams[section.key];
								if (section.key === 'recommended') {
									value = value === 'true' ? 'yes' : 'no';
								}
								formGroup.get(key)?.patchValue(value === 'true' ? true : value);
							}
						}

						if (section.type === 'custom') {
							this.patchPreviousFilters(
								formGroup.get(key) as FormGroup,
								filters,
								filterSections?.find(
									(filterSection: FilterAccordionSection) => filterSection.key === key,
								)?.children as FilterAccordionSection[],
								true,
								selectedCheckboxes,
							);
						}
					}
				});
				formGroup.get('query')?.patchValue(this.route.snapshot.queryParams?.term || '');
			}
		}, 0);
	}

	resetUrlFilters(schema: FilterValueSchema[]): void {
		this.setupURLFilters({}, schema);
	}

	resetURLExceptActiveTab(): void {
		const urlSearchParams = new URLSearchParams(window.location.search);
		const params = (Object as any).fromEntries((urlSearchParams as any).entries());
		const paramsWithNull = Object.keys(params).reduce((acc: any, key: string) => {
			acc[key] = null;
			return acc;
		}, {} as any) as object;
		// manipulate url query paramters
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { ...paramsWithNull, 'selected-tab': params['selected-tab'] },
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}
}
