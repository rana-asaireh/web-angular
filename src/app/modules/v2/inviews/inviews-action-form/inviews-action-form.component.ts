import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { INVIEWS_INVITATION_STATUS } from '@shared/constants/stages';
import { Applicant } from '@shared/models/applicant';
import { InviewsInterviewResult, InviewsSubscription } from '@shared/models/inviews.model';
import { downloadFile } from '@shared/utilities/download-file';
import { InviewsPreviewReportModalComponent } from '../inviews-preview-report-modal/inviews-preview-report-modal.component';

@Component({
	selector: 'hyr-inviews-action-form',
	templateUrl: './inviews-action-form.component.html',
	styleUrls: ['./inviews-action-form.component.scss'],
})
export class InviewsActionFormComponent {
	@Input() application!: Applicant;
	@Input() editableMode = false;
	@Input() inviewsInterviewResult: InviewsInterviewResult | undefined;
	@Input() inviewsInvitationStatus!: string;
	@Input() isInviewsLoading = true;
	@Input() subscription: InviewsSubscription | undefined;
	@Output() sendInvitation = new EventEmitter();
	@Output() refreshStatus = new EventEmitter();
	STATUS = INVIEWS_INVITATION_STATUS;

	constructor(public modalService: NgbModal) {}

	sendInviewsInvitation(resend: boolean): void {
		this.sendInvitation.emit(resend);
	}

	refreshInviewsStatus(): void {
		this.refreshStatus.emit();
	}

	downloadReport(): void {
		if (this.inviewsInterviewResult?.report_link) {
			downloadFile(this.inviewsInterviewResult?.report_link);
		}
	}

	previewReport(): void {
		const modalReference = this.modalService.open(InviewsPreviewReportModalComponent, { size: 'xl' });
		modalReference.componentInstance.link = this.inviewsInterviewResult?.report_link;
	}
}
