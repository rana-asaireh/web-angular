import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-info-card-list',
	templateUrl: './info-card-list.component.html',
	styleUrls: ['./info-card-list.component.scss'],
})
export class InfoCardListComponent implements OnInit {
	constructor() {}

	@Input() info: any;

	ngOnInit(): void {
		console.log(this.info);
	}
}
