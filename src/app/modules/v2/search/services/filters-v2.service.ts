import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES, SLIDER_INITIAL_VALUES } from '@shared/constants/inputs';
import { AggregationBucket, Aggregations, ElasticResponse, Hit, Hits } from '@shared/models/elastic.model';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { FiltersSchema } from '@shared/models/filters-schema.model';

@Injectable({
	providedIn: 'root',
})
export class FiltersV2Service {
	allAggregations: Aggregations[] | undefined = [];
	latestActiveFilter = '';
	OPTIONS_LIMIT = 5;
	PAGE = 1;
	PAGE_LIMIT = 10;
	EXTENDE_INPUT_TYPES = EXTENDED_INPUT_BUILDER_TYPES;
	queryKeyTypes = {
		SPECIFIC: 'specific',
		RANGE: 'range',
	};

	constructor(
		private http: HttpClient,
		private router: Router,
		private route: ActivatedRoute,
		private paginationService: PaginationService,
	) {}

	// method for get Dynamic Filter Fields
	getDynamicFilterFields(searchData: ElasticResponse): Observable<any> {
		return this.http.get<DynamicInput[]>(`${apiPaths.filters.getDynamicSearchableFields}`).pipe(
			map((searchableFields: DynamicInput[]) => {
				const fields: DynamicInput[] = [];
				// duplicate date field if its date range
				searchableFields.forEach((field: DynamicInput) => {
					field.answer = [];
					fields.push(field);
					if (
						field.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE &&
						!field.key.endsWith('-to') &&
						!field.key.endsWith('-from')
					) {
						fields.push({
							...field,
							answer: [],
							key: `${field.key}-to`,
							type: INPUT_BUILDER_TYPES.DATE,
						});
						field.type = INPUT_BUILDER_TYPES.DATE;
						field.key = `${field.key}-from`;
					}
				});

				fields.forEach((field: DynamicInput) => {
					if (
						field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES ||
						field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
						field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
					) {
						field.options = this.getElasticFieldOptions({ elasticData: searchData, field });
						field.config = {
							...field.config,
							disableAddTag: true,
						};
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
					if (field.config?.show_filter_as === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
						field.config = {
							...field.config,
							min: +(field.validations?.min ?? SLIDER_INITIAL_VALUES.MIN),
							max: +(field.validations?.max ?? SLIDER_INITIAL_VALUES.MAX),
						};
					} else {
						delete field.validations;
					}
				});
				return fields;
			}),
		);
	}

	getElasticFieldOptions(data: { elasticData: ElasticResponse; field: DynamicInput }): any {
		if (!data.elasticData.aggregations?.[data.field.key]?.buckets) {
			return [];
		}
		return data.elasticData.aggregations[data.field.key]?.buckets.map((bucket: AggregationBucket) => {
			return {
				_id: bucket.key,
				key: bucket.key,
				// TODO: TO BE UNIFIED IN ONE OPTION VALUE
				option:
					data.field.config?.show_filter_as === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
						? bucket.key
						: bucket.value?.buckets[0]?.key,
				label: bucket.value?.buckets[0]?.key,
				count: bucket.doc_count,
			};
		});
	}

	// to make checkbox visible if it was deleted and selected
	isOptionIsSelctedAndDeleted(bucket: AggregationBucket, filter: DynamicInput): boolean {
		return !!(
			bucket.value.buckets[0]?.deleted === 'true' &&
			this.route.snapshot.queryParams?.[filter.key] &&
			this.route.snapshot.queryParams?.[filter.key] === bucket?.key
		);
	}

	fillFilterAnswers(filter: DynamicInput, route: ActivatedRoute): void {
		filter.answer = [];
		const routeParam = route.snapshot.queryParams;
		if (filter.type === this.EXTENDE_INPUT_TYPES.SLIDER) {
			filter.filterConfig = {
				...filter.filterConfig,
				min: routeParam[filter.key + '_from']
					? routeParam[filter.key + '_from']
					: filter.config?.min ?? SLIDER_INITIAL_VALUES.MIN,
				max: routeParam[filter.key + '_to']
					? routeParam[filter.key + '_to']
					: filter.config?.max ?? SLIDER_INITIAL_VALUES.MAX,
			};
		} else if (routeParam[filter.key]) {
			routeParam[filter.key] instanceof Array
				? (filter.answer = routeParam[filter.key])
				: filter.answer?.includes(routeParam[filter.key])
				? ''
				: filter.answer?.push(
						filter?.config?.prefix
							? routeParam[filter.key]?.substring(filter.config?.prefix.length)
							: routeParam[filter.key],
				  );
		} else {
			filter.answer = [];
		}
		filter.keyReference = Math.random();
	}

	// for handle filter options count
	filterOptionsCountController(filterInput: DynamicInput): void {
		if (filterInput.config?.cachedOptions) {
			filterInput.config.cachedOptions = filterInput.options;
		}
		if (filterInput.options) {
			filterInput.options =
				filterInput.options.length > this.OPTIONS_LIMIT
					? filterInput.options?.slice(0, this.OPTIONS_LIMIT)
					: filterInput.options?.slice(0, filterInput.options?.length);
		}
	}

	submitSearch(
		searchQuery: { key: string; value?: any; type?: string } | { key: string; value?: any; type?: string }[],
	): void {
		this.paginationService.pagination.page = 1;
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams:
				!Array.isArray(searchQuery) && searchQuery.type === this.queryKeyTypes.RANGE
					? {
							...searchQuery.value,
							...(this.route.snapshot.queryParamMap.get('page') && {
								page: this.paginationService.pagination.page,
							}),
					  }
					: !Array.isArray(searchQuery)
					? {
							[searchQuery.key]: searchQuery.value,
							...(this.route.snapshot.queryParamMap.get('page') && {
								page: this.paginationService.pagination.page,
							}),
					  }
					: this.convertArrayToObject(searchQuery),
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: false,
		});
	}

	convertArrayToObject(searchQueries: { key: string; value?: any; type?: string }[]): { [key: string]: string } {
		const convertedObject: { [key: string]: string } = {};
		searchQueries.forEach(searchQuery => {
			convertedObject[searchQuery?.key] = searchQuery.value;
		});
		if (this.route?.snapshot?.queryParamMap?.get('page')) {
			convertedObject.page = this.paginationService?.pagination?.page + '';
		}
		return convertedObject;
	}

	resetFilters(event: FormGroup): void {
		event.reset();
		this.latestActiveFilter = '';
		this.paginationService.pagination.page = 1;
		this.router.navigate([], { queryParams: {} });
	}

	setSearchInputValue(): string {
		return this.route.snapshot.queryParams?.term ? this.route.snapshot.queryParams?.term : '';
	}

	formatElasticHits(hits: Hits): any {
		let applicantsList = [];
		if (hits?.hits?.length) {
			applicantsList = hits?.hits?.map((item: Hit) => {
				return {
					...item._source,
					_id: item._id,
				};
			});
		}
		// mimic paginated response from elastic response
		return {
			docs: applicantsList?.length ? applicantsList : [],
			page: this.PAGE,
			limit: this.PAGE_LIMIT,
			// TODO: convert limit to dynamic
			totalPages: (hits?.total?.value || 10) / this.PAGE_LIMIT,
			totalDocs: hits?.total?.value,
		};
	}

	deleteQueryParameterFromCurrentRoute(filterName: string): void {
		const params = { ...this.route.snapshot.queryParams };
		if (params?.[filterName]) {
			delete params?.[filterName];
			this.router.navigate([], { queryParams: params });
		}
	}

	deleteQueryParamWithRemoveFromBrowserHistory(param: string) {
		const currentUrl = new URL(window.location.href);
		const params = new URLSearchParams(currentUrl.search);
		params.delete(param);
		currentUrl.search = params.toString();
		window.history.replaceState({}, '', currentUrl.toString());
	}

	getInternalData(q: string): Observable<any> {
		return this.http.get(environment.apiPath + `/drop-downs?q=${q}&name=`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/* This function is used to hide sections and sections options based on website settings keys or based on dependsOn attr */
	canShowSectionFilter(props: {
		fieldVisibiltyDependsOn?: string;
		websiteSettings?: WebsiteSettings;
		section: DynamicInput;
	}): boolean {
		if (
			props?.fieldVisibiltyDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS &&
			props.websiteSettings &&
			Object.keys(props.websiteSettings).length
		) {
			if (props?.section?.options?.length) {
				props.section.options = props.section.options.filter(data => {
					const keys = data.filterConfig?.dependsOnWebsiteSettingKeys?.map((key: string) => {
						return props.websiteSettings?.[key];
					});
					if (keys && keys.length && data?.filterConfig?.dependsOnWebsiteSettingKeys) {
						return keys.every((value: boolean) => value);
					}
					return true;
				});
			}
			if (Array.isArray(props?.section?.filterConfig?.dependsOnWebsiteSettingKeys)) {
				const keys = props?.section?.filterConfig?.dependsOnWebsiteSettingKeys?.map((key: string) => {
					return props.websiteSettings?.[key];
				});
				if (keys && keys.length && props.section?.filterConfig?.dependsOnWebsiteSettingKeys) {
					return keys.every((value: boolean) => value);
				}
			}
			return true;
		} else if (props.fieldVisibiltyDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE) {
			// return true if there is options and false if there is not
			return !!props?.section?.options?.length;
		}
		return true;
	}

	checkEmptyRoutes(): boolean {
		return !!Object.keys(this.route.snapshot.queryParams).length;
	}

	submitSearchBar(searchQuery: { [key: string]: string }): void {
		this.paginationService.pagination.page = 1;
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				...searchQuery,
				...(this.route.snapshot.queryParamMap.get('page') && {
					page: this.paginationService.pagination.page,
				}),
			},
		});
	}

	addSearchBarValuesToUrl(searchQuery: { key: string; value?: string | string[] }[]): void {
		const queryArray = {};
		searchQuery.forEach(query => {
			queryArray[query.key] = query.value;
		});
		this.submitSearchBar(queryArray);
	}

	resetSelectedDeletedOptions(searchQuery: string[], filter: DynamicInput, searchSchema: FiltersSchema[]): void {
		this.paginationService.pagination.page = 1;
		const params = this.route.snapshot.queryParams;
		if (params[filter.key] && params[filter.key].some((param: string) => searchQuery.includes(param))) {
			const newParams = {};
			for (const key in params) {
				if (key !== filter.key) {
					newParams[key] = params[key];
				} else {
					const filteredValues = params[key].filter((val: string) => !searchQuery.includes(val));
					if (filteredValues.length > 0) {
						newParams[key] = filteredValues;
					}
				}
			}
			filter?.filterConfig?.affectedFiltersToReset?.forEach(affectedFilterKey => {
				searchSchema.forEach(section => {
					section.filter_inputs.forEach(filterInput => {
						if (filterInput.key === affectedFilterKey) {
							this.deleteParamWithValue(filterInput, newParams);
						}
					});
				});
			});
			this.router.navigate([], {
				relativeTo: this.route,
				queryParams: newParams,
			});
		}
	}

	deleteParamWithValue(filter: DynamicInput, params: Object) {
		const relatedOptions = params[filter.key];
		if (Array.isArray(relatedOptions)) {
			const newValues = relatedOptions.filter(value => !filter?.filterConfig?.deletedOptions?.includes(value));
			if (newValues.length === 0) {
				filter.options = [];
				delete params[filter.key];
			} else {
				params[filter.key] = newValues;
			}
		} else if (relatedOptions === filter?.filterConfig?.deletedOptions?.[0]) {
			delete params[filter.key];
		}
	}
}
