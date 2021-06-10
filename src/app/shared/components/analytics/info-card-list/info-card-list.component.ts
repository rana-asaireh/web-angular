import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-info-card-list',
	templateUrl: './info-card-list.component.html',
	styleUrls: ['./info-card-list.component.scss'],
})
export class InfoCardListComponent implements OnInit {
	@Input() info: any;

	constructor() {}

	ngOnInit(): void {}
}
