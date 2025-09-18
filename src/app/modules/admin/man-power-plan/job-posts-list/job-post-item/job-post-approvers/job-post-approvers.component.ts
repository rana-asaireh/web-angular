import { Component, Input, OnInit } from '@angular/core';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPost, StatusHistory } from '@shared/models/job-post-item.model';
import { Approver } from '@shared/models/approver.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { APPROVAL_STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-job-post-approvers',
	templateUrl: './job-post-approvers.component.html',
	styleUrls: ['./job-post-approvers.component.scss'],
})
export class JobPostApproversComponent implements OnInit {
	@Input() approvers: Approver[] | undefined;
	@Input() jobPost!: JobPost | JobPostGETModel;
	@Input() alignment: 'justify-content-start' | 'justify-content-end' = 'justify-content-end';
	@Input() showStepper = true;
	@Input() showRequisitionStatusTitle = false;
	lastJobPostApprovalStatus?: StatusHistory;

	ngOnInit() {
		this.lastJobPostApprovalStatus = this.jobPost?.latest_status;
	}

	get showLastJobPostApprovalStatus(): boolean {
		const hasApprovers = this.approvers?.length;
		const hasFinalApprovers = this.jobPost.basic_details.final_approvers?.length;
		const hasLastStatus = !!this.lastJobPostApprovalStatus;
		const isPending =
			this.jobStatus[this.lastJobPostApprovalStatus?.status?.name || ''] === APPROVAL_STATUS.PENDING;

		return !hasApprovers && !hasFinalApprovers && hasLastStatus && !isPending;
	}

	APPROVAL_STATUS = APPROVAL_STATUS;
	jobStatus: { [key in string]: APPROVAL_STATUS } = {
		[JOB_STATUS.REQUESTED_APPROVED]: APPROVAL_STATUS.APPROVED,
		[JOB_STATUS.REQUESTED_REJECTED]: APPROVAL_STATUS.REJECTED,
		[JOB_STATUS.VACANCY_REQUESTED_APPROVED]: APPROVAL_STATUS.APPROVED,
		[JOB_STATUS.VACANCY_REQUESTED_REJECTED]: APPROVAL_STATUS.REJECTED,
		[JOB_STATUS.PUBLISHED_EXPIRED]: APPROVAL_STATUS.EXPIRED,
		[JOB_STATUS.PUBLISHED_CLOSED]: APPROVAL_STATUS.APPROVED,
		[JOB_STATUS.PUBLISHED_ACTIVE]: APPROVAL_STATUS.ACTIVE,
		[JOB_STATUS.PUBLISHED_ON_HOLD]: APPROVAL_STATUS.ON_HOLD,
		[JOB_STATUS.PUBLISHED_CANCELLED]: APPROVAL_STATUS.CANCELLED,
	};
}
