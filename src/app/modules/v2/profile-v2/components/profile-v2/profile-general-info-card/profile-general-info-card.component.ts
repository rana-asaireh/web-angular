import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobSeeker, UploadedByAgency } from '@shared/models/applicant';
import { WorkExperience } from '@shared/models/work-experience.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationPaymentState } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-profile-general-info-card',
	templateUrl: './profile-general-info-card.component.html',
	styleUrls: ['./profile-general-info-card.component.scss'],
})
export class ProfileGeneralInfoCardComponent implements OnChanges {
	@Input() applicantData!: JobSeeker;
	@Input() currentLanguage!: string;
	@Input() showJobTitle = true;
	@Input() canShowCv = false;
	@Input() uploadedByAgency: UploadedByAgency | undefined;
	@Input() paymentState?: ApplicationPaymentState;
	currentCompany!: WorkExperience;

	constructor(
		private filesService: FilesService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData) {
			this.currentCompany = this.getCurrentCompany();
		}
	}

	getCurrentCompany(): any {
		const currentCompany = this.applicantData?.work_experiences?.find(company => {
			return company.currently_working;
		});

		// if there is currently working company
		if (currentCompany) {
			return currentCompany;
		}
		// if no currently working company then select first one as default
		else if (this.applicantData?.work_experiences?.length) {
			return this.applicantData?.work_experiences[0];
		}

		// or return no company
		return {};
	}

	downloadCV($event: MouseEvent): void {
		$event.stopPropagation();

		const cvFile = this.applicantData?.cvs.find(cv => cv.default);
		if (cvFile) {
			this.filesService.openFile({ fileKey: encodeURIComponent(cvFile?.file) });
		} else {
			this.toastService.showToastMessage({
				message: this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'),
				isWarning: true,
			});
		}
	}

	get applicantName(): string {
		return this.applicantData?.full_name || `${this.applicantData?.first_name} ${this.applicantData?.last_name}`;
	}
}
