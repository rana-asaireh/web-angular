import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-status',
	templateUrl: './job-post-status.component.html',
	styleUrls: ['./job-post-status.component.scss'],
})
export class JobPostStatusComponent implements OnInit {
	@Input() jobPost: any = {};
	approvers: any[] = [];
	constructor() {}

	ngOnInit(): void {
		console.log(this.jobPost);
		for (const approver of this.jobPost.basic_details.approvers) {
			for (const admin of approver.admins) {
				this.approvers.push({ data: admin, status: 'approved' });
			}
		}
		// console.log(this.approvers);
	}
}
