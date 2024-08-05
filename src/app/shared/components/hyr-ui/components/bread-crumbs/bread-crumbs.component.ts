import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-bread-crumbs',
	templateUrl: './bread-crumbs.component.html',
	styleUrls: ['./bread-crumbs.component.scss'],
})
export class BreadCrumbsComponent {
	@Input() navs!: {
		label: string;
		navigation: string;
		isActive?: boolean;
	}[];
	constructor() {}
}
