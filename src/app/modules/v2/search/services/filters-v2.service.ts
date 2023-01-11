import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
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
import { SelectedCategory } from '@shared/models/tag.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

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
	generatedSelectedCategories$ = new BehaviorSubject({} as { [key in string]: SelectedCategory });
	generatedSelectedCategoriesObservable = this.generatedSelectedCategories$.asObservable();

	constructor(
		private http: HttpClient,
		private router: Router,
		private route: ActivatedRoute,
		private paginationService: PaginationService,
	) {}

	updateSelectedCategories(selectedCategories: SelectedCategory[]): void {
		const categories = this.generatedSelectedCategories$.getValue();
		selectedCategories.forEach(selectedCategory => {
			if (selectedCategory.value === '') {
				delete categories[selectedCategory.key];
			} else {
				categories[selectedCategory.key] = selectedCategory;
			}
		});
		this.generatedSelectedCategories$.next({
			...categories,
		});
	}

	generateSelectedCategories(params: any, searchData: ElasticResponse): void {
		const paramsKeys = Object.keys(params);
		const aggregation = searchData?.aggregations;
		const formattedCategories: { [key in string]: SelectedCategory } = {};

		paramsKeys.forEach((category: string) => {
			let formattedCategory;
			if (aggregation[category]) {
				if (aggregation[category].buckets) {
					formattedCategory = aggregation[category]?.buckets.reduce(
						(acc: SelectedCategory, bucket: any) => {
							return {
								key: category,
								value: [...(acc.value as string[]), bucket.key],
								tags: [
									...acc.tags,
									{
										id: bucket.key,
										label: category,
										value: bucket.value.buckets[0].key,
									},
								],
							};
						},
						{ key: '', tags: [], value: [] } as SelectedCategory,
					);
				} else {
					if (!aggregation[category].buckets && aggregation[category].value instanceof Object) {
						formattedCategory = aggregation[category].buckets.value.reduce(
							(acc: SelectedCategory, bucket: any) => {
								return {
									key: category,
									value: [...(acc.value as string[]), bucket.key],
									tags: [
										...acc.tags,
										{
											id: bucket.key,
											label: category,
											value: bucket.value.buckets[0].key,
										},
									],
								};
							},
							{ key: '', tags: [], value: [] } as SelectedCategory,
						);
					} else if (aggregation[category].value && !aggregation[category].buckets) {
						formattedCategory = {
							key: category,
							tags: [
								{
									label: category,
									id: aggregation[category].value,
									value: aggregation[category].value,
								},
							],
							value: aggregation[category].value,
						};
					}
				}
			} else {
				if (Array.isArray(params[category])) {
					formattedCategory = params[category].reduce(
						(acc: SelectedCategory, value: string) => {
							return {
								key: category,
								value: [...(acc.value as string[]), value],
								tags: [
									...acc.tags,
									{
										id: value,
										label: value,
									},
								],
							};
						},
						{ key: '', tags: [], value: [] } as SelectedCategory,
					);
				}
				formattedCategory = {
					key: category,
					tags: [{ label: category, id: params[category], value: params[category] }],
					value: params[category],
				};
			}

			formattedCategories[category] = formattedCategory;
		});
		this.generatedSelectedCategories$.next(formattedCategories);
	}

	cancelSelectedFilterTags(tag: { categoryKey: string; id: string }): void {
		console.log(tag, 'cancel');
		const category = this.generatedSelectedCategories$.getValue()[tag.categoryKey];

		const value = Array.isArray(category.value) ? category.value.filter(id => id !== tag.id) : null;

		this.generatedSelectedCategories$.next({
			...this.generatedSelectedCategories$.getValue(),
			[tag.categoryKey]: {
				...category,
				value,
				tags: category.tags.filter((tagItem: any) => tagItem.id !== tag.id),
			},
		});
		console.log(category.value, 'befor');
		console.log(value, 'after');

		this.submitSearch({
			key: tag.categoryKey,
			value,
		});
	}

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
				? // tslint:disable-next-line:no-unused-expression
				  ''
				: filter.answer?.push(routeParam[filter.key]);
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

	submitSearch(searchQuery: { key: string; value?: any; type?: string }): void {
		console.log(searchQuery, 'searchQuery');
		this.paginationService.pagination.page = 1;
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams:
				searchQuery.type === this.queryKeyTypes.RANGE
					? {
							...searchQuery.value,
							...(this.route.snapshot.queryParamMap.get('page') && {
								page: this.paginationService.pagination.page,
							}),
					  }
					: {
							[searchQuery.key]: searchQuery.value,
							...(this.route.snapshot.queryParamMap.get('page') && {
								page: this.paginationService.pagination.page,
							}),
					  },
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: false,
		});
	}

	resetFilters(event: FormGroup): void {
		event.reset();
		this.latestActiveFilter = '';
		this.paginationService.pagination.page = 1;
		this.router.navigate([], { queryParams: {} });
		this.generatedSelectedCategories$.next({});
	}

	setSearchInputValue(): string {
		return this.route.snapshot.queryParams?.term ? this.route.snapshot.queryParams?.term : '';
	}

	formatElasticHits(hits: Hits): any {
		const applicantsList = hits?.hits?.map((item: Hit) => {
			return {
				...item._source,
				_id: item._id,
			};
		});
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
		delete params?.[filterName];
		this.router.navigate([], { queryParams: params });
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

	addSearchBarValuesToUrl(searchQuery: { key: string; value?: string }[]): void {
		const queryArray = {};
		searchQuery.forEach(query => {
			queryArray[query.key] = query.value;
		});
		this.submitSearchBar(queryArray);
	}
}
