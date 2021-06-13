import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Tag } from '@shared/models/tag.model';

@Component({
	selector: 'hyr-tags-item',
	templateUrl: './tags-item.component.html',
	styleUrls: ['./tags-item.component.scss'],
})
export class TagsItemComponent implements OnInit {
	@Input() tag: Tag | undefined;
	@Input() enableRemove = false;
	@Input() index: number | undefined;
	@Output() tagRemoved = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
