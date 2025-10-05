import { Component, Input, OnInit } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { ApprovalService } from '@shared/services/approval.service';

@Component({
	selector: 'hyr-job-post-action-info',
	templateUrl: './job-post-action-info.component.html',
	styleUrls: ['./job-post-action-info.component.scss'],
})
export class JobPostActionInfoComponent implements OnInit {
	@Input() approver?: Admin[] | Admin | any;
	@Input() delegatee?: Admin | any;
	@Input() status: APPROVAL_STATUS = APPROVAL_STATUS.PENDING;
	@Input() approverNameKey = 'full_name';
	approverName? = '';
	onBehalfName? = '';

	APPROVAL_STATUS = APPROVAL_STATUS;
	readonly statusesWithApprovalDetails = new Set<APPROVAL_STATUS>([
		APPROVAL_STATUS.ACTIVE,
		APPROVAL_STATUS.CANCELLED,
		APPROVAL_STATUS.ON_HOLD,
		APPROVAL_STATUS.EXPIRED,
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
			case APPROVAL_STATUS.ACTIVE:
				return 'talent_acquisition.published';
			case APPROVAL_STATUS.CANCELLED:
				return 'talent_acquisition.cancelled';
			case APPROVAL_STATUS.ON_HOLD:
				return 'talent_acquisition.on_hold';
			case APPROVAL_STATUS.EXPIRED:
				return 'others.expired';
			default:
				return '';
		}
	}
	get statusClass(): string {
		switch (this.status) {
			case APPROVAL_STATUS.ACTIVE:
				return 'text-success';
			case APPROVAL_STATUS.CANCELLED:
			case APPROVAL_STATUS.EXPIRED:
				return 'text-danger';
			case APPROVAL_STATUS.ON_HOLD:
				return 'text-warning';
			default:
				return '';
		}
	}
}
