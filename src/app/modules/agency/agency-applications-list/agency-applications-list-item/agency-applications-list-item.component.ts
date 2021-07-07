import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	@Input() applicant!: Applicant;
	@Input() isSharedApplication = false;
	@Input() stages: Stage[] = [];

	constructor(private router: Router) {}

	ngOnInit(): void {}

	moveToApplication(): void {
		if (this.isSharedApplication) {
			this.router.navigateByUrl('/agency/application-details/' + this.applicant._id);
		}
	}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: Stage) => {
			return (this.applicant.current_stage.stage as any) === stage._id;
		});
	}
}
