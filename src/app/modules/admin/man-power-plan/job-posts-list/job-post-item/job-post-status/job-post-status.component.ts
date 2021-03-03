import { Component, Input, OnInit } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-job-post-status',
	templateUrl: './job-post-status.component.html',
	styleUrls: ['./job-post-status.component.scss'],
})
export class JobPostStatusComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() hideTopLabel = false;
	approvers: any[] = [];
	constructor() {}

	ngOnInit(): void {
		for (const approver of this.jobPost.basic_details.approvers) {
			for (const admin of approver.admins) {
				this.approvers.push({ data: admin, status: this.getStatus(approver) });
			}
		}
	}

	getStatus(approver: any): string {
		if (approver.status) {
			return approver.status.status.name;
		}
		return '';
	}
}
