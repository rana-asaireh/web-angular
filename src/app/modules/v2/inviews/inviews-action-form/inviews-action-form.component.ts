import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import {
	InviewsInterviewResult,
	InviewsJobDetails,
	InviewsSubscription,
	inviewsInvitationStatus,
} from '@shared/models/inviews.model';
import { InviewsService } from '../services/inviews.service';
import { AI_TECHNICAL_INTERVIEW, INVIEWS_INVITATION_STATUS } from '@shared/constants/inviews';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-inviews-action-form',
	templateUrl: './inviews-action-form.component.html',
	styleUrls: ['./inviews-action-form.component.scss'],
})
export class InviewsActionFormComponent implements OnChanges {
	@Input() application!: Applicant;
	@Input() editableMode = false;
	@Input() inviewsJobDetails: InviewsJobDetails | undefined;
	@Input() inviewsInterviewResult: InviewsInterviewResult | undefined;
	@Input() inviewsInvitationStatus!: inviewsInvitationStatus;
	@Input() isInviewsLoading = true;
	@Input() isLoading = false;
	@Input() subscription: InviewsSubscription | undefined;
	@Output() sendInvitation = new EventEmitter();
	@Output() invitationWithdrawed = new EventEmitter();
	@Output() refreshStatus = new EventEmitter();
	@Output() downloadReport = new EventEmitter();
	@ViewChild('inviewsReportIframe') inviewsReportIframe: any;
	AI_TECHNICAL_INTERVIEW = AI_TECHNICAL_INTERVIEW;
	STATUS = INVIEWS_INVITATION_STATUS;
	safeUrl!: SafeUrl;
	canSendInvitation = false;
	isSubscriptionActive = false;
	showInvitationDate = false;
	constructor(
		public modalService: NgbModal,
		public domSanitizer: DomSanitizer,
		private inviewsService: InviewsService,
		private translateService: TranslateService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inviewsInterviewResult?.currentValue?.report_link) {
			this.configureSafeUrl();
		}
		if (changes?.subscription?.currentValue && this.subscription) {
			this.isSubscriptionActive = this.inviewsService.checkSubscription(this.subscription as InviewsSubscription);
		}
		if (changes?.inviewsInvitationStatus) {
			this.canSendInvitation = [
				this.STATUS.REJECTED,
				this.STATUS.INCOMPLETE,
				this.STATUS.WITHDRAWED,
				'',
			].includes(this.inviewsInvitationStatus.status);
			this.showInvitationDate = ![this.STATUS.INCOMPLETE, this.STATUS.WITHDRAWED].includes(
				this.inviewsInvitationStatus.status,
			);
		}
	}

	sendInviewsInvitation(resend: boolean): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		if (resend) {
			modalReference.componentInstance.header = 'inviews.re_invite_header';
			modalReference.componentInstance.body = this.translateService.instant('inviews.re_invite_body');
		} else {
			modalReference.componentInstance.header = 'inviews.candidate_invitation';
			modalReference.componentInstance.body = this.translateService.instant(
				'inviews.are_you_sure_to_invite_candidate',
			);
		}
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result.then(() => {
			this.sendInvitation.emit(resend);
		});
	}

	refreshInviewsStatus(): void {
		this.refreshStatus.emit();
	}

	downloadInviewsReport(): void {
		if (this.inviewsInterviewResult?.report_link) {
			this.downloadReport.emit();
		}
	}

	configureSafeUrl(): void {
		if (this.inviewsInterviewResult?.report_link) {
			this.safeUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.inviewsInterviewResult?.report_link);
		}
	}

	withdrawInvitation(): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });

		modalReference.componentInstance.header = 'inviews.withdraw_header';
		modalReference.componentInstance.body = this.translateService.instant('inviews.withdraw_body');
		modalReference.componentInstance.confirmationType = 'submit';

		modalReference.result.then(() => {
			this.invitationWithdrawed.emit();
		});
	}
}
