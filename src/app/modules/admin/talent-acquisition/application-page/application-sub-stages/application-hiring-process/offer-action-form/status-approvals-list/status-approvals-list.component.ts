import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Admin } from '@shared/models/admin.model';
import { Approvers, HireOfferModel } from '@shared/models/hiring-offer.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { capitalizeSentences } from '@shared/utilities/string';

@Component({
	selector: 'hyr-status-approvals-list',
	templateUrl: './status-approvals-list.component.html',
	styleUrls: ['./status-approvals-list.component.scss'],
})
export class StatusApprovalsListComponent implements OnInit {
	@Input() activeOffer!: HireOfferModel;
	@Input() stageName = '';
	document = document;
	approverOrRejector: string[] = [];
	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {
		this.initApproversAndRejectors();
		this.stageName = capitalizeSentences(this.stageName);
	}

	initApproversAndRejectors(): void {
		this.activeOffer.approvers.forEach(level => {
			if (level.action_by) {
				this.approverOrRejector.push(this.getApproverOrRejector(level));
			}
		});
	}

	getApproverOrRejector(approvers: Approvers): string {
		const approverIndex = approvers.approver
			.map(approver => {
				return approver._id;
			})
			.indexOf(approvers.action_by);
		return (approvers.approved ? 'Approved by : ' : 'Rejected by : ') + approvers.approver[approverIndex].full_name;
	}

	formatAdminsStr(admins: Admin[]): string {
		const approversNames: string[] = [];
		const fullNamePipe = new FullNamePipe();

		admins.forEach(admin => {
			const adminSt = fullNamePipe.transform(admin);
			approversNames.push(adminSt);
		});

		return approversNames.join(', ');
	}
}
