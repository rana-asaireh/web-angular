import { Component, Input, OnChanges } from '@angular/core';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { Admin } from '@shared/models/admin.model';
import { ApprovalService } from '@shared/services/approval.service';

@Component({
	selector: 'hyr-approval-status',
	templateUrl: './approval-status.component.html',
	styleUrls: ['./approval-status.component.scss'],
})
export class ApprovalStatusComponent implements OnChanges {
	// TODO:unify user and Admin Types
	@Input() approver?: Admin[] | Admin | any;
	@Input() delegatee?: Admin | any;
	@Input() status: APPROVAL_STATUS = APPROVAL_STATUS.PENDING;
	@Input() isShowLast = false;
	@Input() approverNameKey = 'full_name';
	@Input() autoApprove = false;
	approverName? = '';
	onBehalfName? = '';
	APPROVAL_STATUS = APPROVAL_STATUS;

	constructor(private approvalService: ApprovalService) {}

	ngOnChanges(): void {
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

	get getApprovalStatusKey(): string {
		if (this.autoApprove) {
			return 'others.auto_approved';
		}

		switch (this.status) {
			case APPROVAL_STATUS.APPROVED:
				return this.isShowLast ? 'others.last_approved' : 'others.approved';
			default:
				return 'others.rejected';
		}
	}
}
