import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
//import { ActivatedRoute } from '@angular/router';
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
	showMoreClickedFilter = '';

	constructor(private dynamicFiltersService: DynamicFiltersV2Service, private route: ActivatedRoute) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		if (this.searchData) {
			this.formatFilter();
		}
	}

	formatFilter() {
		this.searchSchema.forEach((filter: FiltersSchema) => {
			filter.filter_inputs.forEach((filterInput: DynamicInput) => {
				const aggregation = this.searchData?.aggregations[filterInput.key];
				this.appendSelectedFiltersValues(filterInput);
				if (
					this.dynamicFiltersService.latestActiveFilter &&
					filterInput.key === this.dynamicFiltersService.latestActiveFilter
				) {
					this.dynamicFiltersService.allAggregations?.[filterInput.key].buckets.forEach(
						(bucket: AggregationBucket) => {
							//if (filterInput.options.length <= 10) {
							filterInput?.options?.push(this.formatFilterOption(bucket));
							//}
						},
					);
				} else {
					if (aggregation) {
						if (!aggregation.value && aggregation.buckets.length === 0) {
							filterInput.options = [];
							return;
						}
						filterInput.options = [];
						if (aggregation.buckets) {
							aggregation.buckets.forEach((bucket: AggregationBucket) => {
								//if (filterInput.options.length <= 10) {
								filterInput?.options?.push(this.formatFilterOption(bucket));

								//}
							});
						} else {
							if (!aggregation.buckets && aggregation.value) {
								aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
									//if (filterInput.options.length <= 10) {
									filterInput?.options?.push(this.formatFilterOption(bucket));
									//}
								});
							}
						}
					}
				}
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
		this.showMoreButtonLabel = 'Show less';
		this.showMoreOptionsFlag = true;
		this.showMoreClickedFilter = document.getElementById(section.key)?.id || '';
	}

	// controlShowMoreButtonDisplaying(length: number, filter: DynamicInput) {
	// 	if (filter?.options && filter.options.length > length && !this.showMoreOptionsFlag) {
	// 		filter.options = filter?.options?.slice(0, 6)
	// 	}
	// }

	appendSelectedFiltersValues(filter: DynamicInput) {
		const routeParam = this.route.snapshot.queryParams[filter.key];
		if (routeParam) {
			routeParam instanceof Array ? (filter.answer = routeParam) : filter.answer?.push(routeParam);
		} else {
			filter.answer = [];
		}
	}
}
