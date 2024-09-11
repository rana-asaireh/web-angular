import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Admin } from '@shared/models/admin.model';
import { JoinArrayPipe } from '@shared/pipes/join-array.pipe';

@Component({
	selector: 'hyr-approval-status',
	templateUrl: './approval-status.component.html',
	styleUrls: ['./approval-status.component.scss'],
})
export class ApprovalStatusComponent implements OnInit {
	@Input() approver?: Admin[] | Admin | any;
	@Input() delegatee?: Admin | any;
	@Input() status: -1 | 1 | 2 = 1;
	@Input() isShowLast = false;
	@Input() approverNameKey = 'full_name';
	approverName? = '';

	constructor(private joinArrayPipe: JoinArrayPipe, private translateService: TranslateService) {}

	ngOnInit(): void {
		if (this.approver) {
			this.generateApproverName();
		}
	}

	generateApproverName(): void {
		this.approverName = this.joinArrayPipe.transform(
			Array.isArray(this.approver) ? this.approver : [this.approver],
			this.approverNameKey,
			this.translateService.instant('others.comma_v3'),
		);
	}
}
