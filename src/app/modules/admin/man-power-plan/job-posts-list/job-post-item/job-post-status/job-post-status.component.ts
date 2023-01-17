import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-job-post-status',
	templateUrl: './job-post-status.component.html',
	styleUrls: ['./job-post-status.component.scss'],
})
export class JobPostStatusComponent implements OnInit, OnChanges {
	@Input() jobPost!: JobPost | JobPostGETModel;
	@Input() hideTopLabel = false;
	@Input() alignment: 'justify-content-start' | 'justify-content-end' = 'justify-content-end';
	@Input() showStepper = true;
	approvers: any[] = [];
	constructor() {}

	ngOnInit(): void {
		this.initApproverArr();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.initApproverArr();
		}
	}

	initApproverArr(): void {
		this.approvers = [];

		this.jobPost?.basic_details?.approvers?.forEach(approver => {
			this.approvers.push({ status: this.getStatus(approver) });
		});
		this.jobPost?.basic_details?.final_approvers?.forEach(approver => {
			this.approvers.push({ status: this.getStatus(approver) });
		});
	}

	getStatus(approver: any): string {
		if (!approver.status) {
			return '';
		}
		const status = approver.status.status.name;
		if (status === JOB_STATUS.REQUESTED_APPROVED) {
			return 'approved';
		} else if (status === JOB_STATUS.REQUESTED_REJECTED) {
			return 'rejected';
		}
		return '';
	}
}
