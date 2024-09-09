import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPost } from '@shared/models/job-post-item.model';
import { Approver } from '@shared/models/approver.model';
import { JobPostGETModel } from '@shared/models/job-post.model';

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
	translatedComma = '';
	jobStatus: { [key in string]: -1 | 1 } = {
		[JOB_STATUS.REQUESTED_APPROVED]: 1,
		[JOB_STATUS.REQUESTED_REJECTED]: -1,
	};

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {
		this.translatedComma = this.translateService.instant('others.comma_v3');
	}
}
