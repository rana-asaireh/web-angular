import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-status',
	templateUrl: './job-post-status.component.html',
	styleUrls: ['./job-post-status.component.scss'],
})
export class JobPostStatusComponent implements OnInit {
	@Input() jobPost: any = {};
	constructor() {}

	ngOnInit(): void {
		console.log(this.jobPost);
	}
}
