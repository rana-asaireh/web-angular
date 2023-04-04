import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { USER_TYPES } from '@shared/constants/users';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { AgencyService } from '../../services/agency.service';
import { UploadCvSubmitComponent } from './upload-cv-submit/upload-cv-submit.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;
	@Input() agency = '';
	bulkCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});
	isAdmin = false;
	websiteSettings: WebsiteSettings | undefined;
	USER_TYPES = USER_TYPES;
	currentUserLanguage = '';
	agencyCandidateProtectedWorkFlow = false;

	constructor(
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		public agenciesService: AgencyService,
		private modalService: NgbModal,
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			validation: { required: false },
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				showValidationMsg: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agenciesService.validateCvsFile(
						this.agencyCandidateProtectedWorkFlow,
						file,
						this.sharedJob.job_post._id,
					);
				},
				classes: 'w-100',
			},
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);

		this.isAdmin = this.currentUserService.getUserType() === USER_TYPES.ADMIN;
		this.getWebsiteSettings();
	}

	uploadCVClicked(): void {
		if (this.isAdmin) {
			this.openApplyToJobModal();
		} else {
			this.router.navigate(['agency/upload-cv', { jobPost: this.sharedJob.job_post._id }]);
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			this.agencyCandidateProtectedWorkFlow = settings.apply_new_agency_work_flow;
		});
	}

	openApplyToJobModal(): void {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { centered: true, size: 'xl' });
		modalReference.componentInstance.formValue = {};
		modalReference.componentInstance.isAgency = true;
		modalReference.componentInstance.websiteSettings = this.websiteSettings;
		modalReference.result.then(
			formData => {
				const candidateCvData = {
					jobseeker: formData,
					job_post: this.sharedJob.job_post._id,
				};
				this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				});
			},
			() => {},
		);
	}
}
