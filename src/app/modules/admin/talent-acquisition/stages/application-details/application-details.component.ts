import { Component, Input } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Stage } from '@shared/models/stages.model';
import { FilesService } from '@shared/services/files.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { ChecklistWithUploadModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-application-details',
	templateUrl: './application-details.component.html',
	styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent {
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
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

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
		}
	}
}
