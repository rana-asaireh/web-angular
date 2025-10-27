import { Component, Input } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { JOB_STATUS } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-job-post-item-status',
	templateUrl: './job-post-item-status.component.html',
	styleUrls: ['./job-post-item-status.component.scss'],
})
export class JobPostItemStatusComponent {
	@Input() approver?: Admin[] | Admin | any;
	@Input() delegatee?: Admin | any;
	@Input() status?: string;
	@Input() approvalStatus?: { [p: string]: APPROVAL_STATUS };
	JOB_STATUS = JOB_STATUS;

	APPROVAL_STATUS = APPROVAL_STATUS;
	readonly statusesWithApprovalDetails = new Set([
		JOB_STATUS.PUBLISHED_EXPIRED,
		JOB_STATUS.PUBLISHED_CLOSED,
		JOB_STATUS.PUBLISHED_ACTIVE,
		JOB_STATUS.PUBLISHED_ON_HOLD,
		JOB_STATUS.PUBLISHED_CANCELLED,
		JOB_STATUS.REQUESTED_CANCELLED,
		JOB_STATUS.REQUESTED_ON_HOLD,
	]);

	get getStatusName(): string {
		switch (this.status) {
			case JOB_STATUS.PUBLISHED_ACTIVE:
			case JOB_STATUS.PUBLISHED_CLOSED:
				return 'talent_acquisition.published';
			case JOB_STATUS.PUBLISHED_CANCELLED:
			case JOB_STATUS.REQUESTED_CANCELLED:
				return 'talent_acquisition.cancelled';
			case JOB_STATUS.PUBLISHED_ON_HOLD:
			case JOB_STATUS.REQUESTED_ON_HOLD:
				return 'talent_acquisition.on_hold';
			case JOB_STATUS.PUBLISHED_EXPIRED:
				return 'others.expired';
			default:
				return '';
		}
	}
	get statusClass(): string {
		switch (this.status) {
			case JOB_STATUS.PUBLISHED_CLOSED:
			case JOB_STATUS.PUBLISHED_ACTIVE:
				return 'text-success';
			case JOB_STATUS.PUBLISHED_CANCELLED:
			case JOB_STATUS.REQUESTED_CANCELLED:
			case JOB_STATUS.PUBLISHED_EXPIRED:
				return 'text-danger';
			case JOB_STATUS.PUBLISHED_ON_HOLD:
			case JOB_STATUS.REQUESTED_ON_HOLD:
				return 'text-warning';
			default:
				return '';
		}
	}
}
