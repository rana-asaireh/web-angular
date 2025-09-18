import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { Admin } from '@shared/models/admin.model';
import { JoinArrayPipe } from '@shared/pipes/join-array.pipe';

@Component({
	selector: 'hyr-approval-status',
	templateUrl: './approval-status.component.html',
	styleUrls: ['./approval-status.component.scss'],
})
export class ApprovalStatusComponent implements OnInit {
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
	readonly statusesWithApprovalDetails = new Set<APPROVAL_STATUS>([
		APPROVAL_STATUS.ACTIVE,
		APPROVAL_STATUS.APPROVED,
		APPROVAL_STATUS.REJECTED,
		APPROVAL_STATUS.CANCELLED,
		APPROVAL_STATUS.ON_HOLD,
	]);
	constructor(private joinArrayPipe: JoinArrayPipe, private translateService: TranslateService) {}

	ngOnInit(): void {
		if (this.approver) {
			this.generateApproverName();
		}
	}

	generateApproverName(): void {
		const approversName = this.joinArrayPipe.transform(
			Array.isArray(this.approver) ? this.approver : [this.approver],
			this.approverNameKey,
			this.translateService.instant('others.comma_v4'),
		);

		if (this.delegatee) {
			this.approverName = this.delegatee.full_name;
			this.onBehalfName = approversName;
		} else {
			this.approverName = approversName;
		}
	}

	get getApprovalStatusKey(): string {
		return this.autoApprove ? 'others.auto_approved' : this.getStatusName;
	}
	get getStatusName(): string {
		switch (this.status) {
			case APPROVAL_STATUS.APPROVED:
				return this.isShowLast ? 'others.last_approved' : 'others.approved';
			case APPROVAL_STATUS.ACTIVE:
				return 'talent_acquisition.published';
			case APPROVAL_STATUS.PENDING:
				return 'others.pending';
			case APPROVAL_STATUS.EXPIRED:
				return 'others.expired';
			case APPROVAL_STATUS.CANCELLED:
				return 'talent_acquisition.cancelled';
			case APPROVAL_STATUS.ON_HOLD:
				return 'talent_acquisition.on_hold';
			default:
				return 'others.rejected';
		}
	}
	get statusClass(): string {
		switch (this.status) {
			case APPROVAL_STATUS.APPROVED:
			case APPROVAL_STATUS.ACTIVE:
				return 'text-success';
			case APPROVAL_STATUS.REJECTED:
			case APPROVAL_STATUS.CANCELLED:
			case APPROVAL_STATUS.EXPIRED:
				return 'text-danger';
			case APPROVAL_STATUS.ON_HOLD:
			case APPROVAL_STATUS.PENDING:
				return 'text-warning';
			default:
				return '';
		}
	}
}
