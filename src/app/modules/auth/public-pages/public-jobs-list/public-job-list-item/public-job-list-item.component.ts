import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-public-job-list-item',
	templateUrl: './public-job-list-item.component.html',
	styleUrls: ['./public-job-list-item.component.scss'],
})
export class PublicJobListItemComponent implements OnInit {
	@Input() jobPost: any;

	constructor() {}

	ngOnInit(): void {}
}
