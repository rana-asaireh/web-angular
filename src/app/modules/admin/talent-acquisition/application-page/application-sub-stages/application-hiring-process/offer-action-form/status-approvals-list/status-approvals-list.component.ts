import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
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
	constructor(public translateService: TranslateService, private modalService: NgbModal) {}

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

	openReasonModal({ reason, isApproved }: { reason: string; isApproved: boolean }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;

		let body = '';
		if (isApproved) {
			body = this.translateService.instant(
				reason
					? 'talent_acquisition.stage_name_has_been_accepted_reason_v2'
					: 'talent_acquisition.approver_offer_accepted',
				{ stageName: this.stageName, reason },
			);
		} else {
			body = this.translateService.instant('talent_acquisition.stage_name_has_been_rejected_reason_v2', {
				stageName: this.stageName,
				reason,
			});
		}
		modalReference.componentInstance.body = body;
	}
}
