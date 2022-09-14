import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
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
export class SearchSchemaBuilderComponent implements OnInit, OnChanges {
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() allAggregations: any;
	// @Input() reInitFilterCategoryList = false;
	@Output() dynamicFilterChanged = new EventEmitter();

	formGroup: FormGroup = new FormGroup({});
	showMoreOptionsFlag = false;
	showMoreButtonLabel = 'Show more';

	constructor(private dynamicFiltersService: DynamicFiltersV2Service, private route: ActivatedRoute) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		//this.dynamicFiltersService.setCachedAggregations(changes.allAggregations.previousValue);
		if (this.searchData) {
			this.formatFilter();
		}

		//console.log(this.searchSchema);
	}

	// reset() {
	// 	this.formGroup.reset()
	// }

	formatFilter() {
		this.searchSchema.forEach((filter: FiltersSchema) => {
			filter.filter_inputs.forEach(filterInput => {
				const aggregation = this.searchData?.aggregations[filterInput.key];
				this.appendSelectedFiltersValues(filterInput);
				//this.handleCheckedFilterWithZeroCount(filterInput, '60d9a0906e5c5f0025f39e3e')
				if (
					this.dynamicFiltersService.latestActiveFilter &&
					filterInput.key === this.dynamicFiltersService.latestActiveFilter
				) {
					this.dynamicFiltersService.allAggregations?.[filterInput.key].buckets.forEach(
						(bucket: AggregationBucket) => {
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
								if (filterInput.options.length <= 5) {
									filterInput.options.push(this.formatFilterOption(bucket));
								}
							});
						} else {
							if (!aggregation.buckets && aggregation.value) {
								this.controlShowMoreButtonDisplaying(aggregation.value.buckets.length);
								aggregation.value?.buckets.forEach((bucket: AggregationBucket) => {
									if (filterInput.options.length <= 5) {
										filterInput.options.push(this.formatFilterOption(bucket));
									}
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

	appendSelectedFiltersValues(filter: DynamicInput) {
		const routeParam = this.route.snapshot.queryParams[filter.key];
		if (routeParam) {
			routeParam instanceof Array ? (filter.answer = routeParam) : filter.answer?.push(routeParam);
			// this.formGroup.addControl(filter.key, new FormControl(routeParam));
		}
	}

	checkIfFilterIsSelected(filter: DynamicInput) {
		return this.route.snapshot.queryParams[filter.key] ? true : false;
	}

	handleCheckedFilterWithZeroCount(filter: DynamicInput, value: string) {
		const firstCheck = this.searchData.aggregations[filter.key]?.buckets?.find((bucket: any) => {
			return value === bucket.key ? bucket : undefined;
		});
		if (!firstCheck) {
			this.searchData.aggregations[filter.key]?.buckets?.find((bucket: any) => {
				return value === bucket.key ? bucket : undefined;
			});
		}
	}
}
