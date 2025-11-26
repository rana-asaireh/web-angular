import { Component, Input, OnChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { Admin } from '@shared/models/admin.model';
import { JoinArrayPipe } from '@shared/pipes/join-array.pipe';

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

	constructor(private joinArrayPipe: JoinArrayPipe, private translateService: TranslateService) {}

	ngOnChanges(): void {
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
