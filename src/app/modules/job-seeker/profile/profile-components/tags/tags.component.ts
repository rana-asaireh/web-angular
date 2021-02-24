import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-tags',
	templateUrl: './tags.component.html',
	styleUrls: ['./tags.component.scss'],
})
export class TagsComponent implements OnChanges {
	@Input() fields: any = {};
	tags = [];

	constructor() {}
	ngOnChanges(): void {
		if (this.fields && this.fields?.tags) {
			this.tags = this.fields.tags;
			// console.log(this.tags)
		}
	}
}
