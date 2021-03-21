import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Tag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-tags-content',
	templateUrl: './tags-content.component.html',
	styleUrls: ['./tags-content.component.scss'],
})
export class TagsContentComponent implements OnInit {
	@Input() tags: Tag[] | undefined;
	@Input() enableRemove = false;
	@Output() tagRemoved = new EventEmitter();
	constructor() {}

	ngOnInit(): void {}
}
