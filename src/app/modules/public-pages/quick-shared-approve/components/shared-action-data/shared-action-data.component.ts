import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, ApplicantDocument, InterviewSlotGET, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-shared-action-data',
	templateUrl: './shared-action-data.component.html',
	styleUrls: ['./shared-action-data.component.scss'],
})
export class SharedActionDataComponent implements OnInit, OnChanges {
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
	@Input() offerStage?: Stage;
	@Input() pageActions!: {
		PROFILE_ACTION: string;
		APPROVER_OFFER_ACTION: string;
		JOB_REQUISITION_ACTION: string;
		INTERVIEW_ACTION: string;
		CANDIDATE_OFFER_ACTION: string;
	};
	@Input() currentStageName!: string;
	@Input() websiteSettings: WebsiteSettings | undefined;
	@Output() actionClicked: EventEmitter<any> = new EventEmitter();
	pageTitle = '';
	actionModalInit!: any;
	showCandidateDetails = true;
	language = '';
	showLastOrgUnit = true;
	rejectedInterview = false;
	acceptedInterview = false;
	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.showCandidateDetails = this.canShowCandidateDetails();
		this.language = this.currentUserService.getCurrentLanguage();
		this.translateService.getTranslation(this.language).subscribe(() => {
			this.setPageDetails();
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.websiteSettings?.currentValue) {
			this.showLastOrgUnit =
				!!(
					this.websiteSettings?.show_last_org_unit_only_interview_easy_approval &&
					this.actionType === this.pageActions.INTERVIEW_ACTION
				) ||
				!!(
					this.websiteSettings?.hide_org_easy_offer_approval &&
					[this.pageActions.APPROVER_OFFER_ACTION, this.pageActions.CANDIDATE_OFFER_ACTION].includes(
						this.actionType,
					)
				);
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
	rejectInterview(): void {
		this.rejectedInterview = true;
	}
	acceptInterview(): void {
		this.acceptedInterview = true;
	}
}
