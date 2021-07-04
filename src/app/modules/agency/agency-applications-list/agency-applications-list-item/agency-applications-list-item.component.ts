import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { STAGE_ACTIONS } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	@Input() applicant!: Applicant;
	isInOnboardingStage = false;

	constructor(private router: Router) {}

	ngOnInit(): void {
		this.isInOnboardingStage = this.applicant.current_stage.actions.some(
			action => action.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
	}

	moveToApplication(): void {
		if (this.isInOnboardingStage) {
			this.router.navigateByUrl('/agency/application-details/' + this.applicant._id);
		}
	}
}
