import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-approvers',
	templateUrl: './job-post-approvers.component.html',
	styleUrls: ['./job-post-approvers.component.scss'],
})
export class JobPostApproversComponent implements OnInit {
	@Input() approvers: any[] = [];
	date = new Date();

	constructor() {}

	ngOnInit(): void {
		console.log(this.approvers);
	}
}
