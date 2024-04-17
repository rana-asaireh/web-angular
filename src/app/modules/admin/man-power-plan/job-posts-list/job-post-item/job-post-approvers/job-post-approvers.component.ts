import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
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

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {}

	getStatusColor(status: string): string {
		if (status === JOB_STATUS.REQUESTED_APPROVED) {
			return 'text-success';
		} else if (status === JOB_STATUS.REQUESTED_PENDING) {
			return 'text-warning';
		} else if (status === JOB_STATUS.REQUESTED_REJECTED) {
			return 'text-danger';
		}
		return '';
	}

	formatAdminsStr(admins: any[]): string {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const admin of admins) {
			const adminSt = fullNamePipe.transform(admin);
			arr.push(adminSt);
		}
		return arr.join(', ');
	}

	displayApproverStatus(status: string): string {
		if (status === JOB_STATUS.REQUESTED_APPROVED) {
			return 'others.approved';
		} else if (status === JOB_STATUS.REQUESTED_REJECTED) {
			return 'others.rejected';
		}
		return 'others.pending';
	}
}
