import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OFFER_INVITATION_STATUS } from '@shared/constants/general';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { OnsiteInvitationModel } from '@shared/models/hiring-offer.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobOffer } from '@shared/models/applicant';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { OnsiteInvitationModalService } from '@shared/services/onsite-invitation-modal.service';

@Component({
	selector: 'hyr-my-job-offer-onsite-invitation',
	templateUrl: './my-job-offer-onsite-invitation.component.html',
	styleUrls: ['./my-job-offer-onsite-invitation.component.scss'],
})
export class MyJobOfferOnsiteInvitationComponent implements OnInit {
	@Input() activeOffer?: JobOffer;
	@Output() offerOnsiteInvitationUpdated = new EventEmitter();
	OFFER_INVITATION_STATUS = OFFER_INVITATION_STATUS;
	isPending = false;
	onsiteInvitation?: OnsiteInvitationModel;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private applicationDetailService: ApplicationDetailService,
		private onsiteInvitationModalService: OnsiteInvitationModalService,
	) {}

	ngOnInit(): void {
		this.onsiteInvitation = this.activeOffer?.onsite_invitation;
		this.isPending = this.onsiteInvitation?.status === OFFER_INVITATION_STATUS.PENDING;
	}

	doActionOnInvitation({ action }: { action: number }): void {
		const modalReference = this.onsiteInvitationModalService.openInvitationActionModal({
			action,
			closeModalOnSubmit: false,
		});
		modalReference.componentInstance.formSubmitted.subscribe(
			({ reason = '' }: { reason: string }) => {
				console.log('zx', reason);
				modalReference.componentInstance.isSubmitting = true;
				this.executeOnsiteInvitationAction({ action, reason, modalReference });
			},
			() => {
				modalReference.componentInstance.isSubmitting = false;
			},
		);
	}

	executeOnsiteInvitationAction({
		action,
		reason,
		modalReference,
	}: {
		action: number;
		reason?: string;
		modalReference: NgbModalRef;
	}): void {
		if (!this.activeOffer) {
			return;
		}
		this.applicationDetailService
			.onSiteCandidateAction({
				offerId: this.activeOffer._id,
				action,
				reason,
			})
			.subscribe(
				() => {
					console.log('123');
					this.offerOnsiteInvitationUpdated.emit();
					this.toastService.show(
						this.translateService.instant(
							`talent_acquisition.invitation_${
								action === OFFER_INVITATION_STATUS.ACCEPTED ? 'accepted' : 'rejected'
							}_successfully`,
						),
						{
							classname: 'bg-success text-light',
						},
					);
					this.modalService.dismissAll();
				},
				() => {
					modalReference.componentInstance.isSubmitting = false;
				},
			);
	}
}
