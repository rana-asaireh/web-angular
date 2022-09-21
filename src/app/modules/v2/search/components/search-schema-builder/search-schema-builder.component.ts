import { Component, Input, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DynamicFiltersV2Service } from '../../services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-search-schema-builder',
	templateUrl: './search-schema-builder.component.html',
	styleUrls: ['./search-schema-builder.component.scss'],
})
export class SearchSchemaBuilderComponent implements OnChanges {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() withDynamicFilter = false;

	formGroup: FormGroup = new FormGroup({});
	showMoreOptionsFlag = false;
	thereIsDynamicFilters = false;
	expandedPanelsIds: string[] = [];

	constructor(private dynamicFiltersService: DynamicFiltersV2Service, private route: ActivatedRoute) {}

	ngOnChanges(): void {
		this.expandedPanelsIds = [];

		if (this.searchData) {
			this.formatFilter();
		}
	}

	formatFilter() {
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
				}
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
				this.dynamicFiltersService.handleCachedOptions(filterInput);
				filterInput.keyReference = Math.random();
			});
		});
	}

	handleFilterOptionsTypes(aggregation: any, filterInput: DynamicInput) {
		if (!aggregation.value && aggregation.buckets.length === 0) {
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
			} else if (aggregation.value && (filterInput.type === 'date' || filterInput.type === 'slider')) {
				filterInput.value = aggregation.value || null;
			}
		}
	}

	formatFilterOption(bucket: AggregationBucket) {
		return {
			label: bucket.value.buckets[0].key,
			_id: bucket.key,
			key: bucket.key,
			count: bucket.doc_count,
			option: bucket.key,
		};
	}

	showMoreHandler(section: DynamicInput, filter: FiltersSchema) {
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

	getDynamicFilterFields() {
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
}
