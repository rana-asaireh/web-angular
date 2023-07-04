import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, ApplicantDocument, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Admin, JobPostGETModel, Recruiter } from '@shared/models/job-post.model';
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
		APPROVER_OFFER_ACTION: string;
		JOB_REQUISITION_ACTION: string;
		INTERVIEW_ACTION: string;
		CANDIDATE_OFFER_ACTION: string;
	};
	@Input() currentStageName!: string;
	@Output() actionClicked: EventEmitter<any> = new EventEmitter();
	recruiters!: Recruiter[];
	pageTitle = '';
	actionModalInit!: any;
	showCandidateDetails = true;

	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.showCandidateDetails = this.canShowCandidateDetails();
		this.translateService.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.setPageDetails();
		});
		this.fillRecruiters();
	}

	fillRecruiters(): void {
		if (this.actionType === this.pageActions.JOB_REQUISITION_ACTION) {
			this.recruiters = this.jobPost?.basic_details?.recruiters;
		} else if (this.actionType === this.pageActions.APPROVER_OFFER_ACTION) {
			this.recruiters = this.jobItem.job_post?.basic_details?.recruiters;
		}
	}

	actionClickedEvent(): void {
		this.actionClicked.emit();
	}

	canShowCandidateDetails(): boolean {
		return (
			this.actionType !== this.pageActions.JOB_REQUISITION_ACTION &&
			this.actionType !== this.pageActions.INTERVIEW_ACTION &&
			this.actionType !== this.pageActions.CANDIDATE_OFFER_ACTION
		);
	}

	setPageDetails(): void {
		this.actionModalInit = {
			[this.pageActions.PROFILE_ACTION]: {
				title: this.translateService.instant('talent_acquisition.profile_approval'),
			},
			[this.pageActions.APPROVER_OFFER_ACTION]: {
				title: this.translateService.instant('talent_acquisition.offer_approval_stage', {
					stageName: this.currentStageName,
				}),
			},
			[this.pageActions.INTERVIEW_ACTION]: {
				title: this.translateService.instant('talent_acquisition.interview_invitation'),
			},
		};
	}
}
