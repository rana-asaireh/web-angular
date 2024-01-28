import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SelectedFilterTag } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-tags-container',
	templateUrl: './search-tags-container.component.html',
	styleUrls: ['./search-tags-container.component.scss'],
})
export class SearchTagsContainerComponent {
	@Input() selectedTags!: SelectedFilterTag[];
	@Input() showKey = true;
	@Output() cancelClicked = new EventEmitter<any>();
	constructor(private filterV2Service: FiltersV2Service) {}

	assignAppropriateLabelForTags({ key }: { key: string }): string {
		return this.filterV2Service.searchableDynamicFieldsList?.[key]
			? this.filterV2Service.searchableDynamicFieldsList?.[key].label
			: key;
	}
}
