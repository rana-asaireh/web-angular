import { Component, ContentChild, EventEmitter, Input, OnChanges, OnDestroy, Output, TemplateRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES, SLIDER_INITIAL_VALUES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { AggregationBucket, Aggregations, ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { UsersList, User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DictionaryService } from 'src/app/modules/admin/dictionary/services/dictionary.service';
import { TranslateService } from '@ngx-translate/core';
import { DictionaryCategory } from '@shared/models/dictionary.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { INTERVIEW_TYPES, SHARED_OFFERS_TYPES } from '@shared/constants/general';
import { Subscription } from 'rxjs';
import { AuditLogService } from 'src/app/modules/admin/audit-log/services/audit-log.service';
import { isMobileView } from '@shared/utilities/mobile-utils';

@Component({
	selector: 'hyr-search-schema-builder',
	templateUrl: './search-schema-builder.component.html',
	styleUrls: ['./search-schema-builder.component.scss'],
})
export class SearchSchemaBuilderComponent implements OnChanges, OnDestroy {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() withDynamicFilter = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() searchButton = false;
	@Input() defaultValues: { [key in string]: string } = {};
	@Input() schemaBuilderFormGroup: FormGroup = new FormGroup({});
	@Input() customizedFilter = false;
	@Input() withSearchFilter = false;
	@Input() listOfCustomizedFilters?: { [key: string]: boolean };
	@ContentChild('advancedSchemaFilterTemplate') advancedSchemaFilterTemplate!: TemplateRef<any>;
	@Output() resetSearch = new EventEmitter();
	@Output() searchSubmit = new EventEmitter();
	searchInputValue = '';
	thereIsDynamicFilters = false;
	expandedPanelsIds: string[] = [];
	INPUTS_TYPES = INPUT_BUILDER_TYPES;
	EXTEND_INPUTS_TYPES = EXTENDED_INPUT_BUILDER_TYPES;
	defaultGradingSystem = '100';
	userLanguage = '';
	isMobileView = isMobileView();
	interviewParams = {
		[INTERVIEW_TYPES.UPCOMING]: {
			status: INTERVIEW_TYPES.UPCOMING,
		},
		[INTERVIEW_TYPES.SCHEDULED]: {
			status: INTERVIEW_TYPES.SCHEDULED,
		},
		[INTERVIEW_TYPES.COMPLETED]: {
			status: INTERVIEW_TYPES.COMPLETED,
		},
		[INTERVIEW_TYPES.CANCELLED]: {},
	};
	routeSubscription?: Subscription;

	constructor(
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private jobListService: JobPostListService,
		private route: ActivatedRoute,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private translateService: TranslateService,
		private usersService: UsersService,
		private jobPostListService: JobPostListService,
		private auditLogService: AuditLogService,
	) {}

	ngOnChanges(): void {
		if (!this.customizedFilter || (this.customizedFilter && this.listOfCustomizedFilters)) {
			// To fix reset when there is no elastic search and the fields have data source attribute to it.
			if (!this.searchData) {
				this.routeSubscription = this.route.queryParamMap.subscribe(() => {
					this.prepareSearchData();
				});
			} else {
				this.prepareSearchData();
			}
		}
	}

	ngOnDestroy(): void {
		this.paginationService.pagination.page = 1;
		this.routeSubscription?.unsubscribe();
		this.filtersV2Service.latestActiveFilter = '';
	}

	formatFilter(): void {
		if (!this.thereIsDynamicFilters && this.withDynamicFilter) {
			this.getDynamicFilterFields();
		}
		this.searchSchema.forEach((filter: FiltersSchema) => {
			filter.filter_inputs.forEach((filterInput: DynamicInput) => {
				filterInput.config = {
					...filterInput.config,
					isFilterField: true,
					...(filterInput.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && { isStandalone: true }),
				};
				filterInput.keyReference = Math.random();
				// to hide deleted items on reset
				if (
					filterInput?.schemaConfig?.abilityToShowDeletedItems &&
					!Object.keys(this.route.snapshot.queryParams).length
				) {
					filterInput.isShowDeleted = false;
				}

				// this when there is no aggregations in ElasticResponse
				if (!this.searchData?.aggregations && !filterInput.dataSource) {
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route, filter);
					this.checkIfSectionShouldBeExpandedOnMobile({ filterInput });
					return;
				} else if (filterInput.dataSource) {
					this.loadingUnElasticData('', filterInput, filterInput?.dataSource);
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route, filter);
				} else {
					const aggregation = this.searchData?.aggregations[filterInput.key];
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route, filter);
					// added isAggregationInput to schemaConfig to reset options , if it were not sent from the api
					if (
						(aggregation || filterInput?.schemaConfig?.isAggregationInput) &&
						filterInput.key !== this.filtersV2Service.latestActiveFilter
					) {
						this.handleFilterOptionsTypes(aggregation || { buckets: [] }, filterInput);
						if (filterInput.type === this.INPUTS_TYPES.MULTIPLE_CHOICES) {
							this.filtersV2Service.filterOptionsCountController(filterInput);
						}
					}
				}
				if (filterInput.key !== this.filtersV2Service.latestActiveFilter) {
					filterInput.isShowMore = false;
					filterInput.keyReference = Math.random();
				}
				if (filterInput?.config?.relatedRangeFilterKey) {
					this.updateRelatedSliderFilter(filter, filterInput.config.relatedRangeFilterKey, filterInput);
				}
				/*for resitting affected filters on case of hide condition*/
				if (
					this.isInputFieldVisible({ filterInput }) &&
					!filterInput.answer?.length &&
					filterInput?.schemaConfig?.affectedFiltersToReset?.length
				) {
					filterInput?.schemaConfig?.affectedFiltersToReset.forEach(filterKey => {
						this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
							filterNames: [filterKey],
						});
					});
				}
				if (filterInput.schemaConfig?.hidesAndResetsFiltersWhenHasValue?.length) {
					this.handleDynamicFilterDependencies({ filter, filterInput });
				}
				this.checkIfSectionShouldBeExpandedOnMobile({ filterInput });
			});
		});
	}

	handleDynamicFilterDependencies({
		filter,
		filterInput,
	}: {
		filter: FiltersSchema;
		filterInput: DynamicInput;
	}): void {
		const hasValue = !!filterInput.answer?.length;
		const affectedFilters = filterInput.schemaConfig?.hidesAndResetsFiltersWhenHasValue;

		if (!affectedFilters?.length) {
			return;
		}

		filter.filter_inputs.forEach(targetInput => {
			if (!affectedFilters.includes(targetInput.key)) {
				return;
			}

			targetInput.schemaConfig = {
				...targetInput.schemaConfig,
				hideFilterSection: hasValue,
			};

			if (hasValue) {
				const paramsToDelete = [];

				// only delete range params if slider
				if (targetInput.type === EXTENDED_INPUT_BUILDER_TYPES.SLIDER) {
					paramsToDelete.push(`${targetInput.key}_from`, `${targetInput.key}_to`);
				} else {
					paramsToDelete.push(targetInput.key);
				}

				this.filtersV2Service.deleteQueryParameterFromCurrentRoute({
					filterNames: paramsToDelete,
				});

				targetInput.answer = [];
			}
		});
	}

	// this function is same as ngif condition in the html to check if the field is visible
	isInputFieldVisible({ filterInput }: { filterInput: DynamicInput }): boolean {
		return (
			!(
				filterInput?.schemaConfig?.fieldVisibilityDependsOn ||
				(this.customizedFilter && this.listOfCustomizedFilters)
			) ||
			this.filtersV2Service.canShowSectionFilter({
				fieldVisibilityDependsOn: filterInput.schemaConfig?.fieldVisibilityDependsOn,
				websiteSettings: this.websiteSettings,
				section: filterInput,
				listOfCustomizedFilters: this.listOfCustomizedFilters,
			})
		);
	}

	handleFilterOptionsTypes(aggregation: Aggregations, filterInput: DynamicInput): void {
		if (!aggregation.value && aggregation.buckets?.length === 0) {
			filterInput.options = [];
		}
		filterInput.options = [];
		if (aggregation.buckets) {
			aggregation.buckets.forEach((bucket: AggregationBucket) => {
				filterInput?.options?.push(this.formatFilterOption(bucket, filterInput));
			});
		} else {
			if (!aggregation.buckets && (aggregation.value || aggregation?.filter_out) instanceof Object) {
				(aggregation?.filter_out?.value || aggregation?.value)?.buckets?.forEach(
					(bucket: AggregationBucket) => {
						filterInput?.options?.push(this.formatFilterOption(bucket, filterInput));
					},
				);
			} else if (
				aggregation.value &&
				(filterInput.type === this.INPUTS_TYPES.DATE ||
					filterInput.type === this.EXTEND_INPUTS_TYPES.SLIDER ||
					filterInput.type === this.INPUTS_TYPES.DROPDOWN_LIST ||
					filterInput.type === this.INPUTS_TYPES.DROPDOWN_VALUES)
			) {
				filterInput.value = aggregation.value || null;
			}
		}
	}

	formatFilterOption(bucket: AggregationBucket, filter: DynamicInput): Option {
		if (bucket.value.buckets[0]?.deleted?.buckets[0]?.key_as_string === 'true') {
			filter?.schemaConfig?.deletedOptions?.push(bucket.key);
		}
		return {
			label:
				bucket.value.buckets[0]?.deleted?.buckets[0]?.key_as_string === 'true'
					? bucket.value.buckets[0]?.key + ' - Deleted'
					: bucket.value.buckets[0]?.key,
			_id: bucket.key,
			secondary_label: bucket.doc_count,
			option: filter.type === this.INPUTS_TYPES.DROPDOWN_LIST ? bucket.value.buckets[0].key : bucket.key,
			schemaConfig: {
				isCheckBoxShown: !filter?.schemaConfig?.abilityToShowDeletedItems
					? true
					: bucket.value.buckets[0]?.deleted?.buckets[0]?.key_as_string === 'true' && !filter.isShowDeleted
					? this.filtersV2Service.isOptionIsSelctedAndDeleted(bucket, filter)
					: true,
			},
		};
	}

	showMoreHandler(section: DynamicInput, filter: FiltersSchema, isShowMoreClicked?: boolean): void {
		if (isShowMoreClicked) {
			section.isShowMore = !section.isShowMore;
		} else if (!isShowMoreClicked && section.isShowDeleted) {
			section.isShowMore = true;
		}
		this.searchSchema.forEach(schemaFilter => {
			if (schemaFilter.key === filter.key) {
				schemaFilter.filter_inputs.forEach(filterSection => {
					if (filterSection.key === section.key) {
						if (
							!isShowMoreClicked &&
							section?.schemaConfig?.abilityToShowDeletedItems &&
							!section.isShowDeleted
						) {
							this.filtersV2Service.resetSelectedDeletedOptions(
								filterSection?.schemaConfig?.deletedOptions || [],
								filterSection,
								this.searchSchema,
							);
						}
						if (section.isShowMore && !section.isShowDeleted) {
							filterSection.options = filterSection.config?.cachedOptions;
						} else if (section.isShowMore && section.isShowDeleted) {
							this.handleCachedOptionsWhenHaveDeleted(filterSection);
						} else {
							filterSection.options = filterSection.options?.slice(
								0,
								this.filtersV2Service.OPTIONS_LIMIT,
							);
						}
						if (!section.isShowDeleted && !section.isShowMore) {
							this.formatFilter();
						}
						filterSection.keyReference = Math.random();
					}
				});
			}
		});
	}

	handleCachedOptionsWhenHaveDeleted(section: DynamicInput): void {
		section.options = section?.config?.cachedOptions?.map((option: Option) => {
			return { ...option, schemaConfig: { ...option?.schemaConfig, isCheckBoxShown: true } };
		});
	}

	getDynamicFilterFields(): void {
		///// use cache filter
		this.filtersV2Service.getDynamicFilterFields(this.searchData).subscribe((data: DynamicInput[]) => {
			data.forEach(dynamicFilter => {
				dynamicFilter.config = {
					...dynamicFilter.config,
					hideTopLabel: true,
					custom_hint: '',
					custom_hint_variable: '',
				};

				this.filtersV2Service.fillFilterAnswers(dynamicFilter, this.route);
				const filter: FiltersSchema = {
					key: dynamicFilter.key,
					label: dynamicFilter.label,
					filter_inputs: [dynamicFilter],
				};
				this.checkIfSectionShouldBeExpandedOnMobile({ filterInput: dynamicFilter });
				this.searchSchema.push(filter);
			});
			this.thereIsDynamicFilters = data.length > 0;
		});
	}

	searchClicked(): void {
		this.searchSubmit.emit();
	}
	reset(event?: FormGroup): void {
		if (event) {
			this.filtersV2Service.resetFilters(event, this.defaultValues);
		}
		this.schemaBuilderFormGroup.reset(this.defaultValues);
		this.resetSearch.emit(event);
	}
	dropDownSearched(event: { data: { term: string }; filterInput: DynamicInput }): void {
		if (event.filterInput?.dataSource) {
			this.loadingUnElasticData(event?.data?.term || '', event.filterInput, event.filterInput?.dataSource, false);
		}
	}

	loadingUnElasticData(name = '', filterInput: DynamicInput, filterName: string = '', loadMoreContent = false): any {
		const loadData = {
			interviewJobTitle: () => {
				return this.jobListService
					.getInterviewJobTitles({
						job_title: name,
						approved: true,
						active_interview: 'active',
						...this.route?.snapshot?.queryParams,
						...this.interviewParams[
							this.route.snapshot.paramMap.get('interviewType') ?? INTERVIEW_TYPES.SCHEDULED
						],
					})
					.subscribe((data: { title: string; _id: string }[]) => {
						filterInput.options = data.map((option: { title: string; _id: string }) => {
							return {
								_id: option._id,
								label: option.title,
								option: option.title,
							};
						});
						filterInput.keyReference = Math.random();
					});
			},
			keyTalent: () => {
				return this.filtersV2Service.getInternalData('key_talent').subscribe(data => {
					this.formatDropDownFilterOptions(filterInput, data);
				});
			},
			evaluationRating: () => {
				return this.filtersV2Service.getInternalData('performance_result').subscribe(data => {
					this.formatDropDownFilterOptions(filterInput, data);
				});
			},
			sharedOffersJobTitles: () => {
				const queryParams = this.route.snapshot.queryParams;
				const sharedOffersType = this.route.snapshot.data?.sharedType;
				const offer_status = queryParams.status;
				const param = {
					term: name,
					...(!!sharedOffersType && {
						active: true,
						shared_with_candidate: sharedOffersType === SHARED_OFFERS_TYPES.WITH_CANDIDATE,
					}),
					page: this.getPageForScroll(filterInput, loadMoreContent),
					...(offer_status && {
						offer_status,
					}),
				};
				return this.jobListService.getOfferJobTitles(param).subscribe(data => {
					const filterOptions = filterInput.options;
					filterInput.options = data.docs.map((option: { title: string }) => {
						return {
							_id: option.title,
							label: option.title,
							option: option.title,
						};
					});
					this.loadDataOnScroll({
						filterInput,
						page: param.page,
						loadMoreContent,
						nextPage: data.nextPage,
						filterOptions,
					});
					filterInput.keyReference = Math.random();
				});
			},
			sharedProfilesJobTitles: () => {
				const param = { term: name, page: this.getPageForScroll(filterInput, loadMoreContent) };
				return this.jobListService.getProfileJobTitles(param).subscribe(data => {
					const filterOptions = filterInput.options;
					filterInput.options = data.docs.map((option: { title: string }) => {
						return {
							_id: option.title,
							label: option.title,
							option: option.title,
						};
					});
					this.loadDataOnScroll({
						filterInput,
						page: param.page,
						loadMoreContent,
						nextPage: data.nextPage,
						filterOptions,
					});
					filterInput.keyReference = Math.random();
				});
			},
			// userOrganizationStructure: () => {
			// 	return this.orgStructureService.getAll().subscribe((data: { docs: OrgStructure[] }) => {
			// 		(filterInput.options = data.docs?.map((orgStructure: OrgStructure) => {
			// 			return {
			// 				_id: orgStructure._id,
			// 				option: orgStructure.name,
			// 				label: orgStructure.name,
			// 			};
			// 		})),
			// 			(filterInput.keyReference = Math.random());
			// 	});
			// },
			dictionaryCategory: () => {
				return this.dictionaryService.getCategories().subscribe((data: DictionaryCategory[]) => {
					filterInput.options = data.map(category => {
						return {
							_id: category.category,
							option: this.translateService.instant(`settings.dictionary.${category.label}`),
						};
					});
					filterInput.keyReference = Math.random();
				});
			},
			jobStatus: () => {
				return this.jobPostListService.getStatuses().subscribe(data => {
					(filterInput.options = data?.map(status => {
						return {
							_id: status._id,
							option: status?.translations?.[this.userLanguage]?.[name] || status.name || '',
							label: status?.translations?.[this.userLanguage]?.[name] || status.name || '',
						};
					})),
						(filterInput.keyReference = Math.random());
				});
			},
			byUser: () => {
				if (
					this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) &&
					!this.currentUserService.isSuperAdmin() &&
					!this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS)
				) {
					const currentUser = this.currentUserService.getUserData().user;
					filterInput.options = [currentUser]?.map((user: User) => {
						return {
							_id: user._id,
							option: user.full_name || '',
							label: user.full_name,
						};
					});
					filterInput.answer = [currentUser._id];
					filterInput.keyReference = Math.random();
					return;
				} else {
					const param = { name, page: this.getPageForScroll(filterInput, loadMoreContent) };

					return this.usersService
						.getUsersList({ status: 'all', ...param })
						.subscribe((usersList: UsersList) => {
							const filterOptions = filterInput.options;
							filterInput.options = usersList?.docs?.map((user: User) => {
								return {
									_id: user._id,
									option: user.full_name || '',
									label: user.full_name,
								};
							});
							this.loadDataOnScroll({
								filterInput,
								page: param.page,
								loadMoreContent,
								nextPage: usersList.nextPage,
								filterOptions,
							});
							filterInput.keyReference = Math.random();
						});
				}
			},
			auditModule: () => {
				return this.auditLogService.getModules().subscribe((data: string[]) => {
					filterInput.options = data.map(module => {
						return {
							_id: module,
							option: module,
						};
					});
					filterInput.keyReference = Math.random();
				});
			},
		};

		return loadData[filterName]();
	}

	getPageForScroll(filterInput: DynamicInput, loadMoreContent = false): number {
		let page = 1;
		if (filterInput.schemaConfig?.scrollToEndEnabled) {
			page =
				filterInput.schemaConfig?.currentPage && loadMoreContent
					? filterInput.schemaConfig?.currentPage + 1
					: 1;
		}
		return page;
	}
	loadDataOnScroll(data: {
		filterInput: DynamicInput;
		page: number;
		loadMoreContent: boolean;
		nextPage: number;
		filterOptions?: Option[];
	}): number {
		if (data.filterInput?.schemaConfig?.scrollToEndEnabled) {
			data.filterInput.schemaConfig.currentPage = data.page;
			data.filterInput.schemaConfig.isLastPage = !!data.nextPage;
		}
		if (data?.filterInput?.schemaConfig?.scrollToEndEnabled && data.loadMoreContent) {
			if (data?.filterOptions?.length && data.filterInput.options) {
				data.filterInput.options.push(...data.filterOptions);
			}
		}
		return data.page;
	}

	formatDropDownFilterOptions(filterInput: DynamicInput, data: any): void {
		filterInput.options = data.hits.hits.map((dataList: any) => {
			return {
				_id: dataList._id,
				label: dataList._source.name,
				option: dataList._source.name,
			};
		});
		this.filtersV2Service.addTagFromDataSourceInput({ input: { ...filterInput } });
		filterInput.keyReference = Math.random();
	}

	updateRelatedSliderFilter(filter: FiltersSchema, filterRangeKey: string, filterInput: DynamicInput): void {
		// to get affected filter section
		const affectedFilterSection = filter.filter_inputs?.find(section => section.key === filterRangeKey);
		const filterAnswer = filterInput.answer;

		if (filterAnswer?.length && affectedFilterSection && affectedFilterSection.config) {
			affectedFilterSection.config.max = Number(filterAnswer[filterAnswer.length - 1]);
			filterInput.answer = [filterAnswer?.[filterAnswer?.length - 1]];
		} else if (!filterAnswer?.length && affectedFilterSection && affectedFilterSection.config) {
			affectedFilterSection.config.max = 100;
		}
		// for change url param if new range have been selected
		const routeParam = this.route.snapshot.queryParams;
		if (
			filterAnswer?.[filterAnswer.length - 1] &&
			filterAnswer?.[filterAnswer.length - 1] !== this.defaultGradingSystem &&
			(routeParam[affectedFilterSection?.key + '_from'] || routeParam[affectedFilterSection?.key + '_to'])
		) {
			// give the new min/max values on url depened on affecting field value
			this.filtersV2Service.submitSearch({
				key: '',
				value: {
					[affectedFilterSection?.key + '_from']: SLIDER_INITIAL_VALUES.MIN,
					[affectedFilterSection?.key + '_to']: affectedFilterSection?.config?.max,
				},
				type: this.filtersV2Service.queryKeyTypes.RANGE,
			});
		}
		if (filterAnswer) {
			this.defaultGradingSystem = filterAnswer[0];
		}
	}

	dropdownScrolledToEnd(filterInput: DynamicInput, $event: any): void {
		this.loadingUnElasticData($event.term || '', filterInput, filterInput?.dataSource, true);
	}

	showDeletedFilterOptions(section: DynamicInput, filter: FiltersSchema): void {
		this.filtersV2Service.latestActiveFilter = '';
		section.isShowDeleted = !section.isShowDeleted;
		this.showMoreHandler(section, filter, false);
	}

	prepareSearchData(): void {
		this.searchInputValue = this.filtersV2Service.setSearchInputValue();
		this.expandedPanelsIds = [];
		this.formatFilter();
		this.userLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	checkIfSectionShouldBeExpandedOnMobile({ filterInput }: { filterInput: DynamicInput }): void {
		if ((this.isMobileView && filterInput.answer?.length) || !this.isMobileView) {
			this.expandedPanelsIds.push(filterInput.key);
		}
	}
}
