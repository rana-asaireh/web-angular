import { Component, Input, OnInit } from '@angular/core';
import { SelectedFilterTag } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-tags-v2',
	templateUrl: './search-tags-v2.component.html',
	styleUrls: ['./search-tags-v2.component.scss'],
})
export class SearchTagsV2Component implements OnInit {
	@Input() tags!: SelectedFilterTag[];

	constructor(private filtersV2Service: FiltersV2Service) {}

	ngOnInit(): void {}

	onCancel($event: SelectedFilterTag): void {
		this.filtersV2Service.cancelSelectedFilterTags($event);
	}
}
