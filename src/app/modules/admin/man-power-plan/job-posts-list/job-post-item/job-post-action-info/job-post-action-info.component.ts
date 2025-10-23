import { Component, Input, OnInit } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { ApprovalService } from '@shared/services/approval.service';
import { JOB_STATUS } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-job-post-action-info',
	templateUrl: './job-post-action-info.component.html',
	styleUrls: ['./job-post-action-info.component.scss'],
})
export class JobPostActionInfoComponent implements OnInit {
	@Input() approver?: Admin[] | Admin | any;
	@Input() delegatee?: Admin | any;
	@Input() status?: string;
	@Input() approverNameKey = 'full_name';
	JOB_STATUS = JOB_STATUS;
	approverName? = '';
	onBehalfName? = '';

	APPROVAL_STATUS = APPROVAL_STATUS;
	readonly statusesWithApprovalDetails = new Set([
		JOB_STATUS.PUBLISHED_EXPIRED,
		JOB_STATUS.PUBLISHED_CLOSED,
		JOB_STATUS.PUBLISHED_ACTIVE,
		JOB_STATUS.PUBLISHED_ON_HOLD,
		JOB_STATUS.PUBLISHED_CANCELLED,
	]);

	constructor(private approvalService: ApprovalService) {}

	ngOnInit(): void {
		if (this.approver) {
			this.generateApproverName();
		}
	}

	generateApproverName(): void {
		const { approverName, onBehalfName } = this.approvalService.generateApproverDisplayNames(
			this.approver,
			this.approverNameKey,
			this.delegatee,
		);
		this.approverName = approverName;
		this.onBehalfName = onBehalfName;
	}

	get getStatusName(): string {
		switch (this.status) {
			case JOB_STATUS.PUBLISHED_ACTIVE:
			case JOB_STATUS.PUBLISHED_CLOSED:
				return 'talent_acquisition.published';
			case JOB_STATUS.PUBLISHED_CANCELLED:
				return 'talent_acquisition.cancelled';
			case JOB_STATUS.PUBLISHED_ON_HOLD:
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
			case JOB_STATUS.PUBLISHED_EXPIRED:
				return 'text-danger';
			case JOB_STATUS.PUBLISHED_ON_HOLD:
				return 'text-warning';
			default:
				return '';
		}
	}
}
