import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AgencyCandidate, Applicant, UploadedBy } from '@shared/models/applicant';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	@Input() applicant!: Applicant;
	@Input() isSharedApplication = false;
	@Input() isCompletedSharedApplicant = false;
	@Output() onboardingFormClicked = new EventEmitter();
	isInOnboardingStage = false;
	currentStageName = '';
	LANGAUGE = '';
	jobSeekerInfo!: AgencyCandidate;
	constructor(private router: Router, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.jobSeekerInfo = {
			...this.applicant?.jobseeker,
			application_reference_id: this.applicant.application_reference_id,
			uploaded_by: this.applicant?.uploaded_by as UploadedBy,
		};
		this.LANGAUGE = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isInOnboardingStage = this.applicant.current_stage.actions.some(
			action => action.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
		this.currentStageName =
			this.applicant.current_stage.stage?.translations?.[this.LANGAUGE].name ||
			this.applicant.current_stage.stage?.name;
	}

	moveToApplication(): void {
		if (this.isSharedApplication && this.isInOnboardingStage) {
			this.router.navigateByUrl('/agency/application-details/' + this.applicant._id);
		}
	}
}
