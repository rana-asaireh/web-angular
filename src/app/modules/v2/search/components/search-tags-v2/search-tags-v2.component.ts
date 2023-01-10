import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { SelectedCategory } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-tags-v2',
	templateUrl: './search-tags-v2.component.html',
	styleUrls: ['./search-tags-v2.component.scss'],
})
export class SearchTagsV2Component implements OnInit, OnChanges {
	@Input() searchData!: ElasticResponse;
	params: any;
	selectedCategories!: SelectedCategory[];
	constructor(public filtersV2Service: FiltersV2Service, public route: ActivatedRoute) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(params => {
			this.params = params;
		});

		if (this.params && this.searchData) {
			this.filtersV2Service.generateSelectedCategories(this.params, this.searchData);
		}

		this.filtersV2Service.generatedSelectedCategoriesObservable.subscribe(data => {
			this.selectedCategories = Object.values(data);
		});
	}

	ngOnChanges(): void {}

	onCancel(tag: { categoryKey: string; id: string }): void {
		this.filtersV2Service.cancelSelectedFilterTags(tag);
	}
}
