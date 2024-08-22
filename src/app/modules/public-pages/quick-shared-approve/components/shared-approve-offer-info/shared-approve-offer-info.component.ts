import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { ApplicationDocumentsComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-documents/application-documents.component';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';

@Component({
	selector: 'hyr-shared-approve-offer-info',
	templateUrl: './shared-approve-offer-info.component.html',
	styleUrls: ['./shared-approve-offer-info.component.scss'],
})
export class SharedApproveOfferInfoComponent implements OnInit {
	@Input() offer!: HireOfferModel;
	@Input() jobApplication!: Applicant;
	@Input() jobSeeker!: JobSeeker;
	@Input() currentStageName!: string;
	@Input() offerStage?: Stage;
	@Input() currentLang!: string;
	@Input() showJustLastOrgUnit = true;
	@Input() showViewUploadedDocuments = false;
	@Input() interviews?: InterviewGETModel[];

	recruiters: string[] = [];
	hiringManagers: string[] = [];
	canShowDetails = false;
	moveToOfferStageTime: Date | undefined;

	constructor(
		private router: Router,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private interviewService: InterviewService,
	) {}

	ngOnInit(): void {
		this.replaceOfferVariables();
		this.currentLang = this.currentLang.toUpperCase();
		this.canShowDetails =
			this.currentUserService.isCurrentUserLoggedIn() &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		if (this.canShowDetails) {
			this.generateRecruitersAndHiringManagers();
		}
		this.findMoveToOfferStageTime();
	}

	generateRecruitersAndHiringManagers(): void {
		this.recruiters = this.jobApplication?.job_post?.basic_details?.recruiters.map(recruiter => {
			return recruiter?.full_name;
		});
		this.hiringManagers = this.jobApplication?.job_post?.basic_details?.hiring_managers.map(hiringManager => {
			return hiringManager?.admins?.[0]?.full_name;
		});
	}

	replaceOfferLetterVariables(offerLetterContent: string): string {
		return [
			'${Candidate_Joining_Date}',
			'${Long_Candidate_Joining_Date}',
			'${Candidate_Signature}',
			'${Final_Approver_Signature}',
			'${Initial_Signature}',
			'${Approver[0-9]+_Signature}',
		].reduce(
			(content, varibale) => replaceAllTemplateVariablesOccurrences(content, varibale, ''),
			offerLetterContent,
		);
	}

	replaceInitialSignature(): void {
		if (!this.offerStage?.initial_signature) {
			return;
		}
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
		this.replaceInitialSignature();
		if (this.offer.offer_letter_content) {
			this.offer.offer_letter_content = this.replaceOfferLetterVariables(this.offer.offer_letter_content);
		}
		if (this.offerStage?.with_routing_doc && this.offer.routing_doc_content) {
			this.offer.routing_doc_content = this.replaceOfferLetterVariables(this.offer.routing_doc_content);
		}
	}

	findMoveToOfferStageTime(): void {
		this.moveToOfferStageTime = [...(this.jobApplication?.stages || [])]?.reverse()?.find(stage => {
			return stage.stage === this.offerStage?._id;
		})?.at;
	}
	previewOffer(fileName?: string): void {
		if (fileName) {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
		}
	}
	viewJobDetails(jobId?: string): void {
		if (jobId) {
			this.router.navigateByUrl(`/jobs/details/${jobId};approval=true`);
		}
	}

	viewEvaluationForms(): void {
		this.interviewService.openEvaluationFormsModal(this.jobApplication, this.interviews, false);
	}

	viewUploadedDocuments(): void {
		const modalReference = this.modalService.open(ApplicationDocumentsComponent);
		modalReference.componentInstance.applicationId = this.jobApplication._id;
	}
}
