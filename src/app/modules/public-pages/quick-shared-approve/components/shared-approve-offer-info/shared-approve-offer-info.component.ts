import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { USER_TYPES } from '@shared/constants/users';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { OrgUnitsFormatService } from '@shared/services/org-units-format.service';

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
	jobTitle = '';
	formattedUnits: string[] = [];

	get lastFormattedUnit(): string {
		return this.formattedUnits?.[this.formattedUnits.length - 1] || '';
	}

	constructor(
		private router: Router,
		private currentUserService: CurrentUserService,
		private interviewService: InterviewService,
		private talentAcquisitionService: TalentAcquisitionService,
		private filesService: FilesService,
		private orgUnitsFormatService: OrgUnitsFormatService,
	) {}

	ngOnInit(): void {
		this.currentLang = this.currentLang.toUpperCase();
		this.canShowDetails =
			this.currentUserService.isCurrentUserLoggedIn() &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		if (this.canShowDetails) {
			this.generateRecruitersAndHiringManagers();
		}
		this.findMoveToOfferStageTime();
		this.setJobTitle();
		const orgUnits = this.jobApplication?.job_post?.basic_details?.org_structure_units || [];
		this.formattedUnits = this.orgUnitsFormatService.formatUnits(orgUnits);
		console.log(this.formattedUnits);
	}

	setJobTitle(): void {
		const jobPost = this.jobApplication?.job_post;
		this.jobTitle = jobPost?.translations?.[this.currentLang]?.title || jobPost?.basic_details?.title;
	}

	generateRecruitersAndHiringManagers(): void {
		this.recruiters = this.jobApplication?.job_post?.basic_details?.recruiters?.map(recruiter => {
			return recruiter?.full_name;
		});
		this.hiringManagers = this.jobApplication?.job_post?.basic_details?.hiring_managers?.map(hiringManager => {
			return hiringManager?.admins?.[0]?.full_name;
		});
	}

	findMoveToOfferStageTime(): void {
		this.moveToOfferStageTime = [...(this.jobApplication?.stages || [])]?.reverse()?.find(stage => {
			return stage.stage === this.offerStage?._id;
		})?.at;
	}
	previewOffer(fileName?: string): void {
		if (fileName) {
			this.filesService.openFile({
				fileKey: encodeURIComponent(fileName),
			});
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
		this.talentAcquisitionService.viewUploadedDocuments({ applicationId: this.jobApplication._id });
	}
}
