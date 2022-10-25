import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, ApplicantDocument, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-shared-action-data',
	templateUrl: './shared-action-data.component.html',
	styleUrls: ['./shared-action-data.component.scss'],
})
export class SharedActionDataComponent implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPostGETModel;
	@Input() offer!: HireOfferModel;
	@Input() actionType!: string;
	@Input() jobItem!: Applicant;
	@Input() interview!: InterviewGETModel;
	@Input() interviewSlot!: InterviewSlotGET;
	@Input() approver!: Admin | JobSeeker;
	@Input() interviews?: InterviewGETModel[];
	@Input() documents?: ApplicantDocument[];
	@Input() pageActions!: {
		PROFILE_ACTION: string;
		OFFER_ACTION: string;
		JOB_REQUISITION_ACTION: string;
		INTERVIEW_ACTION: string;
	};
	@Output() actionClicked: EventEmitter<any> = new EventEmitter();
	pageTitle = '';
	actionModalInit!: any;

	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.setPageDetails();
		});
	}

	actionClickedEvent(): void {
		this.actionClicked.emit();
	}

	setPageDetails(): void {
		this.actionModalInit = {
			[this.pageActions.PROFILE_ACTION]: {
				title: this.translateService.instant('talent_acquisition.profile_approval'),
			},
			[this.pageActions.OFFER_ACTION]: {
				title: this.translateService.instant('talent_acquisition.offer_approval'),
			},
			[this.pageActions.INTERVIEW_ACTION]: {
				title: this.translateService.instant('talent_acquisition.interview_invitation'),
			},
		};
	}
}
