import { Tag } from '@shared/models/profile.model';
import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-tags-content',
	templateUrl: './tags-content.component.html',
	styleUrls: ['./tags-content.component.scss'],
})
export class TagsContentComponent implements OnInit {
	@Input() tags: Tag[] | undefined;

	constructor() {}

	ngOnInit(): void {}
}
