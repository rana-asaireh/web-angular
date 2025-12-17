import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import {
	EXTENDED_INPUT_BUILDER_TYPES,
	INPUT_BUILDER_TYPES,
	SLIDER_INITIAL_VALUES,
	NUMBER_OF_CANDIDATES_FILTER,
} from '@shared/constants/inputs';
import { AggregationBucket, Aggregations, ElasticResponse, Hit, Hits } from '@shared/models/elastic.model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { SelectedFilterTag, SchemaFilterTag } from '@shared/models/tag.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { TranslateService } from '@ngx-translate/core';
import { candidateSearchSchema } from '@v2/search/schemas/candidate-search-schema';
import { isNotNullable } from '@shared/utilities/object';
import { generateDateObject } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class FiltersV2Service {
	allAggregations: Aggregations[] | undefined = [];
	latestActiveFilter = '';
	OPTIONS_LIMIT = 5;
	PAGE = 1;
	PAGE_LIMIT = 10;
	EXTENDED_INPUT_TYPES = EXTENDED_INPUT_BUILDER_TYPES;
	queryKeyTypes = {
		SPECIFIC: 'specific',
		RANGE: 'range',
	};
	generatedSelectedFilterTags: SelectedFilterTag[] = [];
	cachedDynamicInputs: { [key: string]: DynamicInput } = {};

	constructor(
		private http: HttpClient,
		private router: Router,
		private route: ActivatedRoute,
		private paginationService: PaginationService,
		private translateService: TranslateService,
	) {}

	findDataSourceOption({ key, id }: { key: string; id: string }): string {
		return (
			this.cachedDynamicInputs[key]?.options?.find(option => {
				return option._id === id;
			})?.option || ''
		);
	}

	addTagFromDataSourceInput({ input }: { input: DynamicInput }): void {
		this.cachedDynamicInputs[input.key] = input;
		const id = this.route.snapshot.queryParams[input.key];
		if (!id) {
			return;
		}
		const tagIndex = this.generatedSelectedFilterTags.findIndex(tag => tag.key === input.key);
		if (this.generatedSelectedFilterTags[tagIndex]?.label || !input.options?.length) {
			return;
		}
		if (this.generatedSelectedFilterTags[tagIndex]) {
			this.generatedSelectedFilterTags[tagIndex] = {
				...this.generatedSelectedFilterTags[tagIndex],
				label: this.findDataSourceOption({ key: input.key, id }),
			};
		}
	}

	generateSchemaFilterTag({
		schemaCandidateSearch,
	}: {
		schemaCandidateSearch: typeof candidateSearchSchema;
	}): SchemaFilterTag {
		const schemaFilterTag: SchemaFilterTag = {};

		schemaCandidateSearch.forEach((filter: { filter_inputs: any[] }) => {
			filter.filter_inputs.forEach((section: { key: string | number; type: string }) => {
				schemaFilterTag[section.key] = section.type;
			});
		});
		return schemaFilterTag;
	}

	generateSelectedTags({
		params,
		searchData,
		schemaFilterTag,
	}: {
		params: any;
		searchData: ElasticResponse;
		schemaFilterTag: SchemaFilterTag;
	}): void {
		const paramsKeys = Object.keys(params);
		const aggregation = searchData?.all_aggregations;
		let formattedTags: SelectedFilterTag[] = [];
		// the value that get from aggregation is the min / max value in list
		// but we need to show the exact value that we filter on it
		// so we should read from URl
		const skippedKeysFromAggregation = [
			'years_of_experience_from',
			'years_of_experience_to',
			'expected_monthly_salary_from',
			'expected_monthly_salary_to',
			'last_month_salary_from',
			'last_month_salary_to',
			'date_of_birth_from',
			'date_of_birth_to',
		];
		const handleBucketsHelper = ({ key, buckets }: { key: string; buckets: any }) => {
			const tags = buckets.reduce((formattedFilterTags: SelectedFilterTag[], bucket: any) => {
				const selectedValues = Array.isArray(params[key]) ? params[key] : [params[key]];

				if (selectedValues.includes(bucket.key)) {
					return [
						{
							key,
							label: bucket.value.buckets[0].key,
							id: bucket.key,
						},
						...formattedFilterTags,
					];
				}
				return formattedFilterTags;
			}, [] as SelectedFilterTag[]);

			formattedTags = [...tags, ...formattedTags];
		};

		paramsKeys.forEach((key: string) => {
			//  excluded params
			if (['candidatesNumber', 'page'].includes(key) || params[key].length < 1) {
				return;
			}
			if (aggregation?.[key] && !skippedKeysFromAggregation.includes(key)) {
				if (aggregation[key].buckets) {
					handleBucketsHelper({ key, buckets: aggregation[key]?.buckets });
				} else if (!aggregation[key].buckets && aggregation[key].value instanceof Object) {
					handleBucketsHelper({ key, buckets: aggregation[key]?.value.buckets });
				} else {
					formattedTags.push({
						key,
						label: aggregation[key].value,
						id: aggregation[key].value,
					});
				}
			} else {
				const isDataSourceInputOptions = ['performance_result', 'latest_key_talent'].includes(key);
				if (Array.isArray(params[key])) {
					const tags = params[key].map((value: string) => {
						return {
							key,
							label: isDataSourceInputOptions ? this.findDataSourceOption({ key, id: value }) : value,
							id: value,
						};
					});
					formattedTags = [...tags, ...formattedTags];
				} else {
					formattedTags.push({
						key,
						label: isDataSourceInputOptions
							? this.findDataSourceOption({ key, id: params[key] })
							: params[key],
						id: params[key],
					});
				}
			}
		});
		formattedTags.forEach(formattedTag => {
			const field = this.translateService.instant('fields_list.' + formattedTag.label);
			if (
				[INPUT_BUILDER_TYPES.MULTIPLE_CHOICES, INPUT_BUILDER_TYPES.SINGLE_CHOICES].includes(
					schemaFilterTag[formattedTag.key],
				) &&
				field !== 'fields_list.' + formattedTag.label
			) {
				formattedTag.label = this.translateService.instant('fields_list.' + formattedTag.label);
			}
			if (['expected_monthly_salary_from', 'expected_monthly_salary_to'].includes(formattedTag.key)) {
				formattedTag.key = `${formattedTag.key}_v1`;
			}
		});
		this.generatedSelectedFilterTags = [...formattedTags];
	}

	cancelSelectedFilterTags(tag: { key: string; id: string }): void {
		const params = { ...this.route.snapshot.queryParams };
		let value = params[tag.key];
		if (Array.isArray(value)) {
			value = value.filter(id => id !== tag.id);
			params[tag.key] = value;
		} else {
			delete params[tag.key];
		}

		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { ...params },
			skipLocationChange: false,
			replaceUrl: false,
		});
	}

	// method for get Dynamic Filter Fields
	getDynamicFilterFields(searchData: ElasticResponse): Observable<any> {
		this.cachedDynamicInputs = {};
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
						field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
						field.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES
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
					this.cachedDynamicInputs[field.key] = field;
				});
				return fields;
			}),
		);
	}

	getElasticFieldOptions(data: { elasticData: ElasticResponse; field: DynamicInput }): any {
		if (!data?.elasticData?.aggregations?.[data?.field?.key]?.buckets) {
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

	fillFilterAnswers(filter: DynamicInput, route: ActivatedRoute, filtersSchema?: FiltersSchema): void {
		filter.answer = [];
		const routeParam = route.snapshot.queryParams;
		if (filter.type === this.EXTENDED_INPUT_TYPES.SLIDER) {
			filter.schemaConfig = {
				...filter.schemaConfig,
				min: routeParam[filter.key + '_from']
					? routeParam[filter.key + '_from']
					: filter.config?.min ?? SLIDER_INITIAL_VALUES.MIN,
				max: routeParam[filter.key + '_to']
					? routeParam[filter.key + '_to']
					: filter.config?.max ?? SLIDER_INITIAL_VALUES.MAX,
			};
		} else if (routeParam[filter.key]) {
			const value = routeParam[filter.key];
			value instanceof Array
				? (filter.answer = value)
				: filter.answer?.includes(value)
				? ''
				: filter.answer?.push(filter?.config?.prefix ? value?.substring(filter.config?.prefix.length) : value);
		} else {
			filter.answer = [];
		}
		if (filtersSchema?.isDateRangeSchema) {
			this.handleDateRangeSchemaValidations({ filter, filtersSchema });
		}
		filter.keyReference = Math.random();
	}

	handleDateRangeSchemaValidations({
		filtersSchema,
		filter,
	}: {
		filtersSchema: FiltersSchema;
		filter: DynamicInput;
	}): void {
		const schemaFilterInputs = filtersSchema?.filter_inputs;
		const changedFilterAnswer = filter?.answer?.[0];
		const isFromKeyDateChanged = filter.key.includes('from');
		const targetInputIndex = isFromKeyDateChanged ? 1 : 0;
		const targetInputValidationKey = isFromKeyDateChanged ? 'min' : 'max';
		schemaFilterInputs[targetInputIndex] = {
			...schemaFilterInputs[targetInputIndex],
			validations: {
				...schemaFilterInputs[targetInputIndex].validations,
				[targetInputValidationKey]: changedFilterAnswer ? generateDateObject(changedFilterAnswer) : null,
			},
		};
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
		input?: DynamicInput,
	): void {
		this.paginationService.pagination.page = 1;
		let params = { ...this.route.snapshot.queryParams };
		if (input?.schemaConfig?.checkAffectedFiltersToResetOnSubmit) {
			const { manipulatedParams, isUpdated } = this.deleteParams({ input });
			if (isUpdated) {
				params = { ...manipulatedParams };
			}
		}
		this.router.navigate([], {
			queryParams: {
				...params,
				...(!Array.isArray(searchQuery) && searchQuery.type === this.queryKeyTypes.RANGE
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
					: this.convertArrayToObject(searchQuery)),
			},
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

	resetFilters(event: FormGroup, defaultValues?: { [key in string]: string }): void {
		event.reset();
		this.latestActiveFilter = '';
		this.paginationService.pagination.page = 1;
		this.router.navigate([], { queryParams: { ...(defaultValues || {}) } });
		this.generatedSelectedFilterTags = [];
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

	deleteQueryParameterFromCurrentRoute({ filterName }: { filterName: string }): void {
		let updated = false;
		const params = { ...this.route.snapshot.queryParams };

		if (params?.[filterName]) {
			delete params?.[filterName];
			updated = true;
		}

		if (updated) {
			this.router.navigate([], { queryParams: params });
		}
	}

	deleteMultipleQueryParameters({ filterNames }: { filterNames: string[] }): void {
		if (!filterNames?.length) {
			return;
		}

		const params = { ...this.route.snapshot.queryParams };
		let updated = false;

		filterNames.forEach(name => {
			if (params[name] !== undefined) {
				delete params[name];
				updated = true;
			}
		});

		if (updated) {
			this.router.navigate([], {
				queryParams: params,
				skipLocationChange: false,
				replaceUrl: false,
			});
		}
	}

	deleteParams({ input }: { input: DynamicInput }): { manipulatedParams: Params; isUpdated: boolean } {
		let isUpdated = false;
		const params = { ...this.route.snapshot.queryParams };
		const affectedFiltersToReset = input?.schemaConfig?.affectedFiltersToReset;
		const affectedFiltersToResetWithPrefix = input?.schemaConfig?.affectedFiltersToResetWithPrefix;
		if (affectedFiltersToReset?.length || affectedFiltersToResetWithPrefix?.length) {
			for (const param in params) {
				if (Object.prototype.hasOwnProperty.call(params, param)) {
					affectedFiltersToReset?.forEach((affectedFiltersToResetItem: string) => {
						if (param === affectedFiltersToResetItem) {
							delete params?.[param];
							isUpdated = true;
						}
					});
					affectedFiltersToResetWithPrefix?.forEach((affectedFilterToResetWithPrefixItem: string) => {
						if (param.includes(affectedFilterToResetWithPrefixItem)) {
							delete params?.[param];
							isUpdated = true;
						}
					});
				}
			}
		}
		return { manipulatedParams: params, isUpdated };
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
		fieldVisibilityDependsOn?: string;
		websiteSettings?: WebsiteSettings;
		section: DynamicInput;
		listOfCustomizedFilters?: { [key: string]: boolean };
	}): boolean {
		if (
			props?.fieldVisibilityDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS &&
			props.websiteSettings &&
			Object.keys(props.websiteSettings).length
		) {
			if (props?.section?.options?.length) {
				props.section.options = props.section.options.filter(data => {
					const keys = data.schemaConfig?.dependsOnWebsiteSettingKeys?.map((key: string) => {
						return props.websiteSettings?.[key];
					});
					if (keys && keys.length && data?.schemaConfig?.dependsOnWebsiteSettingKeys) {
						return keys.every((value: boolean) => value);
					}
					return true;
				});
			}
			if (Array.isArray(props?.section?.schemaConfig?.dependsOnWebsiteSettingKeys)) {
				const keys = props?.section?.schemaConfig?.dependsOnWebsiteSettingKeys?.map((key: string) => {
					return props.websiteSettings?.[key];
				});
				if (keys && keys.length && props.section?.schemaConfig?.dependsOnWebsiteSettingKeys) {
					return keys.every((value: boolean) => value);
				}
			}
			return true;
		} else if (props.fieldVisibilityDependsOn === FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE) {
			// return true if there is options and false if there is not
			return !!props?.section?.options?.length;
		} else if (isNotNullable(props?.listOfCustomizedFilters?.[props.section.key])) {
			return !!props?.listOfCustomizedFilters?.[props.section.key];
		}
		return true;
	}

	checkIsRouteHasQueryParams(): boolean {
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
			filter?.schemaConfig?.affectedFiltersToReset?.forEach(affectedFilterKey => {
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
			const newValues = relatedOptions.filter(value => !filter?.schemaConfig?.deletedOptions?.includes(value));
			if (newValues.length === 0) {
				filter.options = [];
				delete params[filter.key];
			} else {
				params[filter.key] = newValues;
			}
		} else if (relatedOptions === filter?.schemaConfig?.deletedOptions?.[0]) {
			delete params[filter.key];
		}
	}

	validateCandidatesNumber(candidatesNumber: number): number {
		return NUMBER_OF_CANDIDATES_FILTER.includes(candidatesNumber)
			? candidatesNumber
			: candidatesNumber < 50
			? 10
			: 50;
	}
}
