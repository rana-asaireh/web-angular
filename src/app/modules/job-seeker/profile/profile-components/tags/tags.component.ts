import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-tags',
	templateUrl: './tags.component.html',
	styleUrls: ['./tags.component.scss'],
})
export class TagsComponent extends ProfileBaseComponent {
	schema = {
		tags: false,
	};

	constructor() {
		super();
	}
}
