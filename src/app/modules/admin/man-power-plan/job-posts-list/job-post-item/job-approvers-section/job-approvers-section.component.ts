import { Component, Input, OnInit } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { Approver } from '@shared/models/approver.model';

@Component({
	selector: 'hyr-job-approvers-section',
	templateUrl: './job-approvers-section.component.html',
	styleUrls: ['./job-approvers-section.component.scss'],
})
export class JobApproversSectionComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() showApproversComponent = false;
	@Input() showExtraApprovers = true;
	@Input() alignment: 'justify-content-start' | 'justify-content-end' = 'justify-content-end';
	@Input() hideTopLabel = false;
	@Input() showRequisitionStatusTitle = false;
	approvers!: Approver[];

	ngOnInit(): void {
		this.loadApprovers();
	}

	loadApprovers(): void {
		const isJobPostRequested = this.jobPost?.requisition_date;
		if (isJobPostRequested) {
			this.approvers = this.jobPost.basic_details.approvers || [];
		} else {
			this.approvers = this.jobPost.job_vacancy_approvers || [];
			this.showExtraApprovers = false;
		}
	}
}
