import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { SelectedFilterTag } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-tags-v2',
	templateUrl: './search-tags-v2.component.html',
	styleUrls: ['./search-tags-v2.component.scss'],
})
export class SearchTagsV2Component implements OnInit, OnChanges {
	@Input() searchData!: ElasticResponse;
	selectedTags!: SelectedFilterTag[];
	constructor(public filtersV2Service: FiltersV2Service, public route: ActivatedRoute) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.route.queryParams.subscribe(params => {
			if (params && this.searchData) {
				this.filtersV2Service.generateSelectedTags({ params, searchData: this.searchData });
			}

			this.filtersV2Service.generatedSelectedTagsObservable.subscribe(data => {
				this.selectedTags = data;
			});
		});
	}

	onCancel(tag: { key: string; id: string }): void {
		this.filtersV2Service.cancelSelectedFilterTags(tag);
	}
}
