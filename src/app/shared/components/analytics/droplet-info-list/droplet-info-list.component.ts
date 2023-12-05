import { Component, Input } from '@angular/core';
import { allObjectPropertiesAreNull } from '@shared/utilities/object';

@Component({
	selector: 'hyr-droplet-info-list',
	templateUrl: './droplet-info-list.component.html',
	styleUrls: ['./droplet-info-list.component.scss'],
})
export class DropletInfoListComponent {
	allObjectPropertiesAreNull = allObjectPropertiesAreNull;
	@Input() items!: {
		[key: string]: number | null;
	}[];
	constructor() {}
}
