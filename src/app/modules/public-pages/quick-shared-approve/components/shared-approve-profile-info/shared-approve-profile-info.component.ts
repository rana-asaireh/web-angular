import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant, ApplicantDocument } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
// import { Recruiter } from '@shared/models/job-post-item.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-shared-approve-profile-info',
	templateUrl: './shared-approve-profile-info.component.html',
	styleUrls: ['./shared-approve-profile-info.component.scss'],
})
export class SharedApproveProfileInfoComponent implements OnChanges {
	@Input() jobApplication!: Applicant;
	@Input() currentLang!: string;
	@Input() interviews?: InterviewGETModel[];
	@Input() documents?: ApplicantDocument[];
	@Input() websiteSettings!: WebsiteSettings;

	constructor(
		private toastService: ToastService,
		private translateService: TranslateService,
		private talentAcquistionService: TalentAcquisitionService,
		private interviewService: InterviewService,
	) {}
	numberOfSkillsToShow = 3;
	ngOnChanges(change: SimpleChanges) {
		if (change.currentLang.currentValue) {
			this.currentLang = change.currentLang.currentValue.toUpperCase();
		}
	}
	downloadCV(fileName?: string): void {
		if (fileName) {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
		} else {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}
	viewEvaluationForms(): void {
		this.interviewService.openEvaluationFormsModal(this.jobApplication, this.interviews);
	}

	viewUploadedDocuments(): void {
		this.talentAcquistionService.openApplicantDocumentsService(this.documents || []);
	}
	getRecruiters(recruiters: { [key: string]: any }): string[] {
		return recruiters.map((recruiter: { full_name: string }) => {
			return recruiter.full_name;
		});
	}
}
