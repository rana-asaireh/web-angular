import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	constructor() {}

	@Input() jobPost: any;

	ngOnInit(): void {
		console.log(this.jobPost);
	}
}
