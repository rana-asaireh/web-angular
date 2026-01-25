import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AdminAccessRequestItem } from '@modules/v2/admin-access-requests/models/admin-access-request.model';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, ApplicantDocument, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { EducationInformation } from '@shared/models/profile.model';
import { OfferDocument, PublicAction } from '@shared/models/public-action-modal';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { OfferLetterService } from 'src/app/modules/admin/offer-settings/offer-letter/service/offer-letter.service';

@Component({
	selector: 'hyr-shared-action-data',
	templateUrl: './shared-action-data.component.html',
	styleUrls: ['./shared-action-data.component.scss'],
})
export class SharedActionDataComponent implements OnInit {
	@Input() publicActionData!: PublicAction;
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPostGETModel;
	@Input() offer!: HireOfferModel;
	@Input() actionType!: string;
	@Input() jobItem!: Applicant;
	@Input() interview!: InterviewGETModel;
	@Input() interviewSlot!: InterviewGETModel;
	@Input() approver!: Admin | JobSeeker;
	@Input() interviews?: InterviewGETModel[];
	@Input() documents?: ApplicantDocument[];
	@Input() applicationDocuments?: OfferDocument[];
	@Input() adminAccessRequest?: AdminAccessRequestItem;
	@Input() offerStage?: Stage;
	@Input() pageActions!: {
		PROFILE_ACTION: string;
		APPROVER_OFFER_ACTION: string;
		JOB_REQUISITION_ACTION: string;
		INTERVIEW_ACTION: string;
		CANDIDATE_OFFER_ACTION: string;
		ON_SITE_SIGNATURE: string;
		UPDATE_EDUCATION_INFORMATION: string;
		ADMIN_ACCESS_REQUEST: string;
	};
	@Input() currentStageName!: string;
	@Input() showJustLastOrgUnit = true;
	@Input() isLoading = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() actionClicked: EventEmitter<any> = new EventEmitter();
	@Output() invitationAction = new EventEmitter();
	@Output() updateEducationInformationSubmitted = new EventEmitter();

	pageTitle = '';
	actionModalInit!: any;
	showCandidateDetails = true;
	language = '';
	rejectedInterview = false;
	acceptedInterview = false;
	constructor(
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private offerLetterService: OfferLetterService,
	) {}

	ngOnInit(): void {
		this.showCandidateDetails = this.canShowCandidateDetails();
		this.language = this.currentUserService.getCurrentLanguage();
		this.translateService.getTranslation(this.language).subscribe(() => {
			this.setPageDetails();
		});
		if (this.offer) {
			this.replaceOfferVariables();
		}
	}

	get approverAsJobSeeker(): JobSeeker {
		return this.approver as JobSeeker;
	}

	resetAcceptRejectValues() {
		this.rejectedInterview = false;
		this.acceptedInterview = false;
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

	replaceInitialSignature(): void {
		const approversReverse = this.offer.approvers.slice().reverse();
		for (const approver of approversReverse) {
			if (approver?.initial_pad_signature) {
				this.offer.offer_letter_content = replaceAllTemplateVariablesOccurrences(
					this.offer.offer_letter_content,
					'${Initial_Signature}',
					`<img width="120" src="${approver?.initial_pad_signature}" alt="initial signature"/>`,
				);
				break;
			}
		}
	}

	replaceOfferVariables(): void {
		if (this.offerStage?.initial_signature) {
			this.replaceInitialSignature();
		}
		if (this.offer?.offer_letter_content) {
			this.offer.offer_letter_content = this.offerLetterService.replaceOfferLetterVariables(
				this.offer.offer_letter_content,
			);
		}

		if (this.offer?.routing_doc_content) {
			this.offer.routing_doc_content = this.offerLetterService.replaceOfferLetterVariables(
				this.offer.routing_doc_content,
			);
		}
	}

	updateEducationInformationClicked(event: { education_information: EducationInformation }): void {
		this.updateEducationInformationSubmitted.emit(event);
	}
}
