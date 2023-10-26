import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SelectedFilterTag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-search-tags-container',
	templateUrl: './search-tags-container.component.html',
	styleUrls: ['./search-tags-container.component.scss'],
})
export class SearchTagsContainerComponent {
	@Input() selectedTags!: SelectedFilterTag[];
	@Input() showKey = true;
	@Output() cancelClicked = new EventEmitter<any>();
	constructor() {}
}
