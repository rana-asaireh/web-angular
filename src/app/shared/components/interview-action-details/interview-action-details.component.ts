import { Component, Input, OnInit } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { InterviewGETModel } from '@shared/models/interview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RESCHEDULE_INTERVIEW_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-interview-action-details',
	templateUrl: './interview-action-details.component.html',
	styleUrls: ['./interview-action-details.component.scss'],
})
export class InterviewActionDetailsComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	isAdmin = false;

	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isAdmin =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isRecruiter() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			this.currentUserService.isSiteEmployer();
	}
}
