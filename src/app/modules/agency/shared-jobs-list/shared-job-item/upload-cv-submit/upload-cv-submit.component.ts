import { Location } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { yearMonthDay } from '@shared/utilities/dates';
import { CandidateData } from '@shared/models/agency.model';
import { AgencyService } from '../../../services/agency.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Certificate } from '@shared/models/certificate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-upload-cv-submit',
	templateUrl: './upload-cv-submit.component.html',
	styleUrls: ['./upload-cv-submit.component.scss'],
})
export class UploadCvSubmitComponent implements OnInit {
	@Input() formValue: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	form: FormGroup = new FormGroup({});
	jobPostId = '';
	filesUploaded = { profilePictureUploaded: true, cvUploaded: false };
	isAgency = true;
	certificates: Certificate[] = [];

	constructor(
		private location: Location,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private toastService: ToastService,
		private agencyService: AgencyService,
		private currentUserService: CurrentUserService,
		public modal: NgbActiveModal,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobPostId = params.get('jobPost') as string;
		});
		if (this.currentUserService.getUserType() !== 'Agency') {
			this.isAgency = false;
		}
		if (this.formValue && this.formValue.cv) {
			this.filesUploaded.cvUploaded = true;
		}
		if (this.isAgency) {
			this.getWebsiteSettings();
		}
	}

	upload(): void {
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (!this.filesUploaded.profilePictureUploaded || !this.filesUploaded.cvUploaded) {
			this.toastService.show(this.translateService.instant('agency.file_upload_not_complete'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		if (this.form.valid) {
			const candidateData: CandidateData = {
				first_name: this.form.value.first_name,
				last_name: this.form.value.last_name,
				date_of_birth: yearMonthDay(this.form.value.date_of_birth),
				nationality: this.form.value.nationality,
				highest_education: this.form.value.highest_education,
				...(this.certificates.length && { certificates: this.certificates }),
				current_country_of_residence: this.form.value.current_country_of_residence,
				current_city_of_residence: this.form.value.current_city_of_residence,
				years_of_experience: this.form.value.years_of_experience,
				last_month_salary: this.form.value.current_salary,
				expected_monthly_salary: this.form.value.expected_monthly_salary,
				availability: yearMonthDay(this.form.value.availability),
				mobile_number: this.form.value.mobile_number,
				email: this.form.value.email,
				visa_status: this.form.value.visa_status,
				...(this.form.value.visa_expiry_date && {
					visa_expiry_date: yearMonthDay(this.form.value.visa_expiry_date),
				}),
				profile_picture: this.form.value.profile_picture,
				cvs: [{ file: this.form.value.cv, default: true }],
				job_title: this.form.value.job_title,
				sector_experience: this.form.value.sector_experience,
				gender: this.form.value.gender,
			};
			if (this.formValue) {
				this.modal.close(candidateData);
				return;
			}
			if (!this.isAgency) {
				this.formSubmitted.emit(candidateData);
				return;
			}
			candidateData.job_post = this.jobPostId;
			this.uploadCV(candidateData);
		}
	}

	cancel(): void {
		if (this.formValue) {
			this.modal.dismiss();
			return;
		}
		if (!this.isAgency) {
			this.closeModal.emit();
			return;
		}
		this.location.back();
	}

	uploadCV(candidateData: CandidateData): void {
		this.agencyService.applyToJob(candidateData).subscribe(() => {
			this.toastService.show(this.translateService.instant('agency.cv_uploaded_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.location.back();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
		});
	}
}
