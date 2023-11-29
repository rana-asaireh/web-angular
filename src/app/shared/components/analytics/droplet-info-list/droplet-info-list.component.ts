import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-droplet-info-list',
	templateUrl: './droplet-info-list.component.html',
	styleUrls: ['./droplet-info-list.component.scss'],
})
export class DropletInfoListComponent {
	@Input() items!: {
		[key: string]: number | null;
	}[];
	constructor() {}
}
