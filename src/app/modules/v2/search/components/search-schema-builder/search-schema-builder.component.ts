import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { CONTROLLER_TYPES, EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { SharedV2Service } from '@v2/search/services/shared-v2.service';

@Component({
	selector: 'hyr-search-schema-builder',
	templateUrl: './search-schema-builder.component.html',
	styleUrls: ['./search-schema-builder.component.scss'],
})
export class SearchSchemaBuilderComponent implements OnChanges {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() isSearchInputVisible = false;
	@Input() withDynamicFilter = false;
	@Input() resetCandidateSearch = false;
	@Output() resetSearch = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();

	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: 'term',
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
	showMoreOptionsFlag = false;
	thereIsDynamicFilters = false;
	expandedPanelsIds: string[] = [];
	INPUTS_TYPE_MULTIPLE_CHOICES = INPUT_BUILDER_TYPES.MULTIPLE_CHOICES;
	INPUTS_TYPES = INPUT_BUILDER_TYPES;
	EXTENDE_INPUTS_TYPES = EXTENDED_INPUT_BUILDER_TYPES;

	constructor(
		private dynamicFiltersService: DynamicFiltersV2Service,
		private route: ActivatedRoute,
		private sharedV2Service: SharedV2Service,
	) {}

	ngOnChanges(): void {
		this.searchInputValue = this.sharedV2Service.setSearchInputValue();
		this.expandedPanelsIds = [];

		if (this.resetCandidateSearch) {
			this.formGroup.reset();
		}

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
				if (!this.searchData.aggregations) {
					this.dynamicFiltersService.appendSelectedFiltersValues(filterInput, this.route);
					filterInput.keyReference = Math.random();
					return;
				} else {
					const aggregation = this.searchData?.aggregations[filterInput.key];
					this.dynamicFiltersService.appendSelectedFiltersValues(filterInput, this.route);
					if (
						this.dynamicFiltersService.latestActiveFilter &&
						filterInput.key === this.dynamicFiltersService.latestActiveFilter
					) {
						const innerAggregation = this.dynamicFiltersService.allAggregations?.[filterInput.key];
						if (innerAggregation) {
							this.handleFilterOptionsTypes(innerAggregation, filterInput);
						}
					} else {
						if (aggregation) {
							this.handleFilterOptionsTypes(aggregation, filterInput);
						}
					}
				}

				this.dynamicFiltersService.handleCachedOptions(filterInput);
				filterInput.keyReference = Math.random();
			});
		});
	}

	handleFilterOptionsTypes(aggregation: any, filterInput: DynamicInput): void {
		if (!aggregation.value && aggregation.buckets?.length === 0) {
			filterInput.options = [];
		}
		filterInput.options = [];
		if (aggregation.buckets) {
			aggregation.buckets.forEach((bucket: AggregationBucket) => {
				filterInput?.options?.push(this.formatFilterOption(bucket));
			});
		} else {
			if (!aggregation.buckets && aggregation.value instanceof Object) {
				aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
					filterInput?.options?.push(this.formatFilterOption(bucket));
				});
			} else if (
				aggregation.value &&
				(filterInput.type === this.INPUTS_TYPES.DATE ||
					filterInput.type === this.EXTENDE_INPUTS_TYPES.SLIDER ||
					filterInput.type === this.INPUTS_TYPES.DROPDOWN_LIST ||
					filterInput.type === this.INPUTS_TYPES.DROPDOWN_VALUES)
			) {
				filterInput.value = aggregation.value || null;
			}
		}
	}

	formatFilterOption(bucket: AggregationBucket): any {
		return {
			label: bucket.value.buckets[0].key,
			_id: bucket.key,
			key: bucket.key,
			count: bucket.doc_count,
			option: bucket.key,
		};
	}

	showMoreHandler(section: DynamicInput, filter: FiltersSchema): void {
		this.showMoreOptionsFlag = !this.showMoreOptionsFlag;
		this.searchSchema.map(schemaFilter => {
			if (schemaFilter.key === filter.key) {
				schemaFilter.filter_inputs.map(filterSection => {
					if (filterSection.key === section.key) {
						if (this.showMoreOptionsFlag) {
							filterSection.options = filterSection.config.cachedOptions;
						} else {
							filterSection.options = filterSection.options.slice(0, 7);
						}
						filterSection.keyReference = Math.random();
					}
				});
			}
		});
	}

	getDynamicFilterFields(): void {
		this.dynamicFiltersService.getFilterFields(this.searchData).subscribe((data: DynamicInput[]) => {
			data.map(dynamicFilter => {
				dynamicFilter.config = {
					...dynamicFilter.config,
					hideTopLabel: true,
					custom_hint: '',
					custom_hint_variable: '',
				};
				this.dynamicFiltersService.appendSelectedFiltersValues(dynamicFilter, this.route);
				const dyFilter: FiltersSchema = {
					key: dynamicFilter.key,
					label: dynamicFilter.label,
					filter_inputs: [dynamicFilter],
				};
				this.expandedPanelsIds.push(dyFilter.key);
				this.searchSchema.push(dyFilter);
			});
			this.thereIsDynamicFilters = data.length > 0 ? true : false;
		});
	}

	searchSubmit(event: FormGroup): void {
		this.sharedV2Service.searchSubmit(event);
	}

	reset(event: FormGroup): void {
		this.formGroup.reset();
		this.resetSearch.emit(event);
	}
}
