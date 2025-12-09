import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant, sharedApplicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FilesService } from '@shared/services/files.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Stage } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { environment } from 'src/environments/environment';
import { MATCHING_SCORE_PENDING, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { decodeHtmlEntities } from '@shared/utilities/string';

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
	@Input() valueSecondaryLabel = '';
	@Input() showJobTitle = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() query: any;
	@Input() numberOfSkillsToShow = 3;
	@Input() applicantData!: Applicant | sharedApplicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() currentStage?: Stage;
	@Output() applicationOpened = new EventEmitter<void>();

	aiMatchingThreshold = 0;
	advancedAIMatchingThreshold = 0;
	encodeURIComponent = encodeURIComponent;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		public filesService: FilesService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.aiMatchingThreshold = +environment.ADVANCED_AI_MATCHING_THRESHOLD || 70;
		const abbreviation = this.websiteSettings?.default_currency_obj.abbreviation;
		this.valueSecondaryLabel = abbreviation
			? decodeHtmlEntities({
					str: abbreviation,
			  })
			: '';
	}

	get convertedValue(): string {
		return this.applicantData.jobseeker?.expected_monthly_salary_to_sys_currency
			? `(${this.valueSecondaryLabel})${this.applicantData.jobseeker.expected_monthly_salary_to_sys_currency}`
			: '';
	}

	get isApplicationCardClickable(): boolean {
		return this.canViewApplicantDetails || this.openApplicationDetails;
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

	get matchingScore(): number | undefined {
		return this.applicantData?.matching_score;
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

	get isInProcessing(): boolean {
		return (
			this.matchingScore === MATCHING_SCORE_PENDING ||
			(this.matchingScore >= this.aiMatchingThreshold && !this.applicantData.advanced_matching_score)
		);
	}

	get canShowResults(): boolean {
		return (
			this.applicantData?.advanced_matching_score &&
			this.applicantData?.advanced_matching_score?.total_score !== undefined
		);
	}

	get isLimitedAlignment(): boolean {
		return (
			(this.matchingScore !== MATCHING_SCORE_PENDING &&
				this.matchingScore < this.aiMatchingThreshold &&
				!this.canShowResults) ||
			(this.applicantData?.advanced_matching_score &&
				this.applicantData?.advanced_matching_score?.total_score === undefined)
		);
	}
}
