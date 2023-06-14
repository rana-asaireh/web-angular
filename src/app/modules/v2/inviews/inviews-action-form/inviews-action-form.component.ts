import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { INVIEWS_INVITATION_STATUS } from '@shared/constants/stages';
import { Applicant } from '@shared/models/applicant';
import { InviewsInterviewResult } from '@shared/models/inviews.model';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-inviews-action-form',
	templateUrl: './inviews-action-form.component.html',
	styleUrls: ['./inviews-action-form.component.scss'],
})
export class InviewsActionFormComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() editableMode = false;
	@Input() inviewsInterviewResult: InviewsInterviewResult | undefined;
	@Input() inviewsInvitationStatus!: string;
	@Output() sendInvitation = new EventEmitter();
	@Output() refreshStatus = new EventEmitter();
	STATUS = INVIEWS_INVITATION_STATUS;

	constructor() {}

	ngOnInit(): void {}

	sendInviewsInvitation(resend: boolean): void {
		this.sendInvitation.emit(resend);
	}

	refreshInviewsStatus(): void {
		this.refreshStatus.emit();
	}

	downloadReport(): void {
		if (this.inviewsInterviewResult?.result_data?.report_link) {
			downloadFile(this.inviewsInterviewResult?.result_data?.report_link);
		}
	}
}
