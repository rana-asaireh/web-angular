import { Component, Input, OnInit } from '@angular/core';
import { INVIEWS_INVITATION_STATUS } from '@shared/constants/stages';
import { Applicant } from '@shared/models/applicant';
import { InviewsInterviewResult, InvitationStatus } from '@shared/models/inviews.model';

@Component({
	selector: 'hyr-inviews-action-form',
	templateUrl: './inviews-action-form.component.html',
	styleUrls: ['./inviews-action-form.component.scss'],
})
export class InviewsActionFormComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() editableMode = false;
	@Input() inviewsinvitationStatus!: InvitationStatus;
	@Input() inviewsinterviewResult!: InviewsInterviewResult;
	STATUS = INVIEWS_INVITATION_STATUS;

	constructor() {}

	ngOnInit(): void {}
}
