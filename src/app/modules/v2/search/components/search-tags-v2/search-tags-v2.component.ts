import { Component, Input, OnChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { SelectedFilterTag } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-tags-v2',
	templateUrl: './search-tags-v2.component.html',
	styleUrls: ['./search-tags-v2.component.scss'],
})
export class SearchTagsV2Component implements OnChanges {
	@Input() searchData!: ElasticResponse;
	selectedTags!: SelectedFilterTag[];
	constructor(public filtersV2Service: FiltersV2Service, public route: ActivatedRoute) {}

	ngOnChanges(): void {
		this.route.queryParams.subscribe(params => {
			if (params && this.searchData) {
				this.filtersV2Service.generateSelectedTags({ params, searchData: this.searchData });
			}

			this.selectedTags = this.filtersV2Service.generatedSelectedFilterTags;
		});
	}

	onCancel(tag: { key: string; id: string }): void {
		this.filtersV2Service.cancelSelectedFilterTags(tag);
	}

	//if the value has number don't translate
	//else translate
	isNumber(num: any): boolean {
		return (typeof num === 'number' || (typeof num === 'string' && num.trim() !== '')) && !isNaN(num as number);
	}

	//if the value is arabic don't translate,
	//else translate
	hasArabicCodepoints(str: any): boolean {
		return /[\u0600-\u06FF]/.test(str);
	}

	//same value return empty result
	//so the value is arabic don't translate,
	//else translate
	hasNullValue(value: any): boolean {
		return value === undefined || value === null || value === '';
	}
}
