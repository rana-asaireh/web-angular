import { Component, Input } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FilesService } from '@shared/services/files.service';
import { ChecklistWithUploadModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { Stage } from '@shared/models/stages.model';
import { AI_SCORE_THRESHOLD } from '@shared/constants/general';

@Component({
	selector: 'hyr-advanced-application-details',
	templateUrl: './advanced-application-details.component.html',
	styleUrls: ['./advanced-application-details.component.scss'],
})
export class AdvancedApplicationDetailsComponent {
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
	AI_SCORE_THRESHOLD = AI_SCORE_THRESHOLD;
	encodeURIComponent = encodeURIComponent;

	constructor(public filesService: FilesService, public modalService: NgbModal, private router: Router) {}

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
			modal.result.then(
				_ => {},
				() => {},
			);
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
