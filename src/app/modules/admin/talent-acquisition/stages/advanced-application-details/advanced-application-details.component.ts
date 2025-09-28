import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FilesService } from '@shared/services/files.service';
import { ChecklistWithUploadModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { Stage } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { environment } from 'src/environments/environment';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-advanced-application-details',
	templateUrl: './advanced-application-details.component.html',
	styleUrls: ['./advanced-application-details.component.scss'],
})
export class AdvancedApplicationDetailsComponent implements OnInit {
	@Input() canViewApplicantDetails = false;
	@Input() openApplicationDetails = false;
	@Input() currentLanguage = '';
	@Input() defaultCurrency = '';
	@Input() showJobTitle = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() query: any;
	@Input() numberOfSkillsToShow = 3;
	@Input() applicantData!: Applicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() currentStage: Stage | undefined;
	aiMatchingThreshold = 0;
	encodeURIComponent = encodeURIComponent;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		public filesService: FilesService,
		public modalService: NgbModal,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.aiMatchingThreshold = +environment.ADVANCED_AI_MATCHING_THRESHOLD || 70;
	}

	openApplication(): void {
		if (this.openApplicationDetails) {
			if (this.canViewApplicantDetails) {
				this.router.navigate([`/admin/talent-acquisition/application-details/${this.applicantData._id}`], {
					queryParams: this.query,
				});
			}
		} else {
			const modal = this.modalService.open(ChecklistWithUploadModalComponent, {
				size: 'xl',
			});
			modal.componentInstance.currentStage = this.currentStage;
			modal.componentInstance.application = this.applicantData;
			modal.componentInstance.jobPost = this.applicantData.job_post;
		}
	}

	downloadCV(): void {
		const cvFile = this.applicantData.jobseeker?.cvs.find(cv => cv.default);
		if (cvFile) {
			this.filesService.downloadFile({
				fileKey: encodeURIComponent(cvFile?.file),
				fileName: cvFile?.file_name,
			});
		} else {
			this.toastService.showToastMessage({
				message: this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'),
				isWarning: true,
			});
		}
	}

	get workExperienceScore(): number {
		return this.applicantData?.advanced_matching_score?.work_experiences_score ?? 0;
	}

	get aiSkillsScore(): number {
		return this.applicantData?.advanced_matching_score?.skills_score ?? 0;
	}

	get educationScore(): number {
		return this.applicantData?.advanced_matching_score?.educations_score ?? 0;
	}

	get overallScoreReason(): string {
		return (
			this.applicantData?.advanced_matching_score?.translations?.[this.currentLanguage]?.overall_score_reason ??
			''
		);
	}

	get totalAdvancedMatchingScore(): number {
		return this.applicantData?.advanced_matching_score?.total_score ?? 0;
	}

	get isScoringCriteriaEnabled(): boolean {
		return !!(this.jobDetails?.scoring_criteria_size || this.jobDetails?.scoring_criteria_clone?.length);
	}
}
