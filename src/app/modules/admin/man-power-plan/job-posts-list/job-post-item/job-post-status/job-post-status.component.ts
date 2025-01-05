import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel, JobPostStatusApprover } from '@shared/models/job-post.model';
import { JobPostListService } from '../../job-post-list.service';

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
	@Input() showTitleStatusApprover = false;
	approvers: JobPostStatusApprover[] = [];
	approversLength = this.approvers?.length;

	constructor(private jobPostListService: JobPostListService) {}

	ngOnInit(): void {
		this.approversLength = this.approvers?.length || 0;
		this.initApproverArr();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.jobPost) {
			this.initApproverArr();
		}
	}

	initApproverArr(): void {
		this.approvers = this.jobPostListService.generateJobPostApprovers({ jobPost: this.jobPost });
	}
}
