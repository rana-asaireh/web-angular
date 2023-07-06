import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { InviewsInterviewResult, InviewsSubscription } from '@shared/models/inviews.model';
import { InviewsService } from '../services/inviews.service';
import { INVIEWS_INVITATION_STATUS } from '@shared/constants/inviews';

@Component({
	selector: 'hyr-inviews-action-form',
	templateUrl: './inviews-action-form.component.html',
	styleUrls: ['./inviews-action-form.component.scss'],
})
export class InviewsActionFormComponent implements OnChanges {
	@Input() application!: Applicant;
	@Input() editableMode = false;
	@Input() inviewsInterviewResult: InviewsInterviewResult | undefined;
	@Input() inviewsInvitationStatus!: string;
	@Input() isInviewsLoading = true;
	@Input() subscription: InviewsSubscription | undefined;
	@Output() sendInvitation = new EventEmitter();
	@Output() refreshStatus = new EventEmitter();
	@Output() downloadReport = new EventEmitter();
	STATUS = INVIEWS_INVITATION_STATUS;
	safeUrl!: SafeUrl;
	canSendInvitation = false;

	constructor(
		public modalService: NgbModal,
		public domSanitizer: DomSanitizer,
		private inviewsService: InviewsService,
	) {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inviewsInterviewResult?.currentValue?.report_link) {
			this.configureSafeUrl();
		}
		if (changes?.subscription?.currentValue) {
			this.canSendInvitation = !!(
				this.inviewsService.checkSubscription(this.subscription as InviewsSubscription) &&
				[
					this.STATUS.INVITED,
					this.STATUS.REJECTED,
					this.STATUS.INCOMPLETE,
					this.STATUS.WITHDRAWED,
					'',
				].includes(this.inviewsInvitationStatus) &&
				this.editableMode &&
				this.application?.current_stage?.inviews_job
			);
		}
	}

	sendInviewsInvitation(resend: boolean): void {
		this.sendInvitation.emit(resend);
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
}
