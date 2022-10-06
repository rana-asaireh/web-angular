import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CONTROLLER_TYPES, EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { AggregationBucket, Aggregations, ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { OrgStructure } from '@shared/models/org-structure';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-search-schema-builder',
	templateUrl: './search-schema-builder.component.html',
	styleUrls: ['./search-schema-builder.component.scss'],
})
export class SearchSchemaBuilderComponent implements OnInit, OnChanges {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() isSearchInputVisible = false;
	@Input() withDynamicFilter = false;
	@Output() resetSearch = new EventEmitter();
	websiteSetting!: WebsiteSettings;

	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: JOB_POST_GENERAL.TERM,
		label: '',
		placeholder: 'fields_list.search',
		validation: {},
		type: '',
		options: [],
		config: {},
	};
	searchInputFormGroup = new FormGroup({
		term: new FormControl(''),
	});
	searchInputValue = '';
	formGroup: FormGroup = new FormGroup({});
	thereIsDynamicFilters = false;
	expandedPanelsIds: string[] = [];
	INPUTS_TYPE_MULTIPLE_CHOICES = INPUT_BUILDER_TYPES.MULTIPLE_CHOICES;
	INPUTS_TYPES = INPUT_BUILDER_TYPES;
	EXTEND_INPUTS_TYPES = EXTENDED_INPUT_BUILDER_TYPES;
	INTERVIEWS = 'interviews';
	ORG_STRUCTURE = 'org_structure';

	constructor(
		public filtersV2Service: FiltersV2Service,
		private orgStructureService: OrgStructureService,
		private route: ActivatedRoute,
		private websiteSettingService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.websiteSetting = data;
		});
	}
	ngOnChanges(): void {
		this.searchInputValue = this.filtersV2Service.setSearchInputValue();
		this.expandedPanelsIds = [];

		if (this.searchData) {
			this.formatFilter();
		}
	}

	formatFilter(): void {
		if (!this.thereIsDynamicFilters && this.withDynamicFilter) {
			this.getDynamicFilterFields();
		}
		this.searchSchema.forEach((filter: FiltersSchema) => {
			filter.filter_inputs.forEach((filterInput: DynamicInput) => {
				this.expandedPanelsIds.push(filterInput.key);
				// this when there is no aggregations in ElasticResponse
				if (!this.searchData.aggregations && !filterInput.dataSource) {
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route);
					return;
				} else if (filterInput.dataSource) {
					this.loadingUnElasticData('', filterInput, filterInput?.dataSource);
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route);
				} else {
					const aggregation = this.searchData?.aggregations[filterInput.key];
					this.filtersV2Service.fillFilterAnswers(filterInput, this.route);
					if (aggregation && filterInput.key !== this.filtersV2Service.latestActiveFilter) {
						this.handleFilterOptionsTypes(aggregation, filterInput);
						this.filtersV2Service.filterOptionsCountController(filterInput);
					}
				}
				if (filterInput.key !== this.filtersV2Service.latestActiveFilter) {
					filterInput.isShowMore = false;
					filterInput.keyReference = Math.random();
				}
			});
		});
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
			if (!aggregation.buckets && aggregation.value instanceof Object) {
				aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
					filterInput?.options?.push(this.formatFilterOption(bucket, filterInput));
				});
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
		return {
			label: bucket.value.buckets[0].key,
			_id: bucket.key,
			secondary_label: bucket.doc_count,
			option: filter.type === this.INPUTS_TYPES.DROPDOWN_LIST ? bucket.value.buckets[0].key : bucket.key,
		};
	}

	showMoreHandler(section: DynamicInput, filter: FiltersSchema): void {
		section.isShowMore = !section.isShowMore;
		this.searchSchema.forEach(schemaFilter => {
			if (schemaFilter.key === filter.key) {
				schemaFilter.filter_inputs.forEach(filterSection => {
					if (filterSection.key === section.key) {
						if (section.isShowMore) {
							filterSection.options = filterSection.config?.cachedOptions;
						} else {
							filterSection.options = filterSection.options?.slice(
								0,
								this.filtersV2Service.OPTIONS_LIMIT,
							);
						}
						filterSection.keyReference = Math.random();
					}
				});
			}
		});
	}

	getDynamicFilterFields(): void {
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
				this.expandedPanelsIds.push(filter.key);
				this.searchSchema.push(filter);
			});
			this.thereIsDynamicFilters = data.length > 0;
		});
	}

	searchSubmit(event: FormGroup): void {
		this.filtersV2Service.submitSearch({ key: JOB_POST_GENERAL.TERM, value: event?.value?.term });
	}

	reset(event?: FormGroup): void {
		this.formGroup.reset();
		this.resetSearch.emit(event);
	}

	loadingUnElasticData(name = '', filterInput: DynamicInput, filterName: string = ''): any {
		const loadData = {
			orgStructure: () => {
				return this.orgStructureService.getAll({ name }).subscribe(data => {
					filterInput.options = data.docs.map((orgStructure: OrgStructure) => {
						return {
							_id: orgStructure._id,
							label: orgStructure.name,
							option: orgStructure.name,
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
		};

		return loadData[filterName]();
	}

	formatDropDownFilterOptions(filterInput: DynamicInput, data: any): void {
		filterInput.options = data.hits.hits.map((dataList: any) => {
			return {
				_id: dataList._id,
				label: dataList._source.name,
				option: dataList._source.name,
			};
		});
		filterInput.keyReference = Math.random();
	}

	createNgIfStatement(section: DynamicInput): boolean {
		const keys = section.config?.websiteSettingKey?.map((key: string) => {
			return this.websiteSetting?.[key];
		});
		if (keys && keys.length && section?.config?.websiteSettingKey) {
			return keys.every((value: boolean) => value);
		}
		return true;
	}
}
