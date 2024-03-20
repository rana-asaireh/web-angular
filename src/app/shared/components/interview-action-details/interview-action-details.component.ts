import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { InterviewGETModel } from '@shared/models/interview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-interview-action-details',
	templateUrl: './interview-action-details.component.html',
	styleUrls: ['./interview-action-details.component.scss'],
})
export class InterviewActionDetailsComponent implements OnInit, OnChanges {
	@Input() interview!: InterviewGETModel;
	isAdmin = false;
	acceptedMessage = '';
	rejectedMessage = '';

	constructor(private currentUserService: CurrentUserService, private translate: TranslateService) {}

	ngOnInit(): void {
		this.isAdmin =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isRecruiter() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			this.currentUserService.isSiteEmployer();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.interview?.currentValue) {
			this.setupMessages();
		}
	}

	setupMessages(): void {
		this.acceptedMessage = this.isAdmin
			? this.translate.instant('job_seeker.accepted_this_interview_v1', {
					name: this.interview?.details?.response?.by?.name,
			  })
			: this.translate.instant('job_seeker.accepted_interview_v1');
		this.rejectedMessage = this.isAdmin
			? this.translate.instant('job_seeker.rejected_this_interview_v1', {
					name: this.interview?.details?.response?.by?.name,
			  })
			: this.translate.instant('job_seeker.rejected_interview_v1');
	}
}
