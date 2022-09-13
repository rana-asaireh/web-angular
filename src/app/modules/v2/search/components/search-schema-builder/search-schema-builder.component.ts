import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DynamicFiltersV2Service } from '../../services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-search-schema-builder',
	templateUrl: './search-schema-builder.component.html',
	styleUrls: ['./search-schema-builder.component.scss'],
})
export class SearchSchemaBuilderComponent implements OnInit, OnChanges {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() allAggregations: any;
	// @Input() reInitFilterCategoryList = false;
	@Output() dynamicFilterChanged = new EventEmitter();

	formGroup: FormGroup = new FormGroup({});
	showMoreOptionsFlag = false;
	showMoreButtonLabel = 'Show more';

	constructor(private dynamicFiltersService: DynamicFiltersV2Service) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		this.dynamicFiltersService.setCachedAggregations(changes.all_aggregations.previousValue);
		if (this.searchData) {
			this.formatFilter();
		}

		console.log(this.formGroup);
	}

	formatFilter() {
		this.searchSchema.forEach((filter: FiltersSchema) => {
			filter.filter_inputs.forEach(filterInput => {
				const aggregation = this.searchData?.aggregations[filterInput.key];

				if (
					this.dynamicFiltersService.latestActiveFilter &&
					filterInput.key === this.dynamicFiltersService.latestActiveFilter
				) {
					this.dynamicFiltersService.allAggregations[filterInput.key].buckets.forEach(
						(bucket: AggregationBucket) => {
							// if (!this.showMoreOptionsFlag && this.dynamicFiltersService.allAggregations[filterInput.key].buckets.length >= 6) {
							// 	filterInput.options = [];
							// 	aggregation.buckets.forEach((bucket: AggregationBucket) => {
							// 		filterInput.options.push(this.formatFilterOption(bucket));
							// 	});
							// 	return;
							// }
							if (filterInput.options.length <= 5) {
								filterInput.options.push(this.formatFilterOption(bucket));
							}
						},
					);
				} else {
					if (aggregation) {
						if (!aggregation.value && aggregation.buckets.length === 0) {
							filterInput.options = [];
							return;
						}
						if (aggregation.buckets) {
							this.controlShowMoreButtonDisplaying(aggregation.buckets.length);
							aggregation.buckets.forEach((bucket: AggregationBucket) => {
								// if (!this.showMoreOptionsFlag && aggregation.buckets.length >= 6) {
								// 	filterInput.options = [];
								// 	aggregation.buckets.forEach((bucket: AggregationBucket) => {
								// 		filterInput.options.push(this.formatFilterOption(bucket));
								// 	});
								// 	return;
								// }
								if (filterInput.options.length <= 5) {
									filterInput.options.push(this.formatFilterOption(bucket));
								}
							});
						} else {
							if (!aggregation.buckets && aggregation.value) {
								this.controlShowMoreButtonDisplaying(aggregation.value.buckets.length);
								aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
									// if (
									// 	!this.showMoreOptionsFlag &&
									// 	aggregation.value &&
									// 	aggregation.value?.buckets.length >= 6
									// ) {
									// 	filterInput.options = [];
									// 	aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
									// 		filterInput.options.push(this.formatFilterOption(bucket));
									// 	});
									// 	return;
									// }
									if (filterInput.options.length <= 5) {
										filterInput.options.push(this.formatFilterOption(bucket));
									}
								});
							}
						}
					}
				}
				//console.log(filterInput.options);
			});
		});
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

	filterViewMoreClickedHandle($event: any, section: DynamicInput) {
		$event.preventDefault();
		console.log(document.getElementById(section.key));
		this.showMoreButtonLabel = 'Show less';
		//this.showMoreOptionsFlag = !this.showMoreOptionsFlag;
		//this.formatFilter();
	}

	controlShowMoreButtonDisplaying(length: number) {
		if (length <= 6) {
			this.showMoreOptionsFlag = false;
		}
	}
}
