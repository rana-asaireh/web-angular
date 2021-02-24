import { Component, Input, OnInit } from '@angular/core';
import { Tag } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-tags-item',
	templateUrl: './tags-item.component.html',
	styleUrls: ['./tags-item.component.scss'],
})
export class TagsItemComponent implements OnInit {
	@Input() tag: Tag | undefined;

	constructor() {}

	ngOnInit(): void {}
}
