import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { CandidateData } from '@shared/models/agency.model';
import { AgencyService } from '../../../services/agency.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Certificate } from '@shared/models/certificate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable, objectWithoutNullableData } from '@shared/utilities/object';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Translation } from '@shared/models/translations.model';
import { Option } from '@shared/components/form-inputs/input-base';
import { TechnicalSettingsService } from 'src/app/modules/technical-settings/services/technical-settings.service';
import { FIELD_CUSTOMIZATION_TYPES } from '@shared/constants/general';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';

@Component({
	selector: 'hyr-upload-cv-submit',
	templateUrl: './upload-cv-submit.component.html',
	styleUrls: ['./upload-cv-submit.component.scss'],
})
export class UploadCvSubmitComponent implements OnInit {
	@Input() formValue: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isLoading = false;
	@Input() isAgency = true;
	@Input() emailDisabled = false;
	@Input() jobPostId = '';
	@Input() candidateId = '';
	@Input() isPopulatingCv = false;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	form: FormGroup = new FormGroup({});
	currentOptions: any;
	language = '';
	isEmailRequired = true;
	customizedRequiredFieldsValidations!: { [key: string]: boolean };
	filesUploaded = { profilePictureUploaded: true, cvUploaded: true };
	certificates: Certificate[] = [];
	modalSchema!: ModalWrapper;
	statusIndicatorModalSchemas: ModalWrapper = {
		title: 'agency.upload_cv',
		isCloseButtonShown: false,
		isSubmitButtonShown: false,
		withDismissOnClose: false,
	};
	cvTraceId = '';

	constructor(
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private toastService: ToastService,
		private agencyService: AgencyService,
		public modal: NgbActiveModal,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private technicalSettingsService: TechnicalSettingsService,
		private registrationFormService: RegistrationFormService,
	) {}

	ngOnInit(): void {
		this.jobPostId = this.jobPostId || this.route?.snapshot?.params?.jobPost;
		this.candidateId = this.candidateId || this.route?.snapshot?.params?.candidate;
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.candidateId) {
			this.loadCandidateInitialValues();
		}
		if (this.formValue && this.formValue.cv) {
			this.filesUploaded.cvUploaded = true;
		}
		this.getWebsiteSettings();
		this.modalSchema = {
			title: 'agency.upload_cv',
			submitLabel: !this.candidateId ? 'agency.upload_now' : 'agency.convert_candidate',
			isCloseButtonShown: false,
		};
		this.loadMandotaryCvFields();
	}

	loadMandotaryCvFields(): void {
		this.technicalSettingsService
			.getListOfIncludedAndExcludedFieldsTemplate({ type: FIELD_CUSTOMIZATION_TYPES.cv })
			.subscribe(response => {
				this.customizedRequiredFieldsValidations = response;
				this.customizedRequiredFieldsValidations.expected_monthly_salary_percentage_range =
					response.expected_monthly_salary;
			});
	}

	loadCandidateInitialValues(): void {
		this.currentOptions = {
			...(isNotNullable(this.formValue.gender_object?._id) && {
				gender: this.convertToOption(this.formValue.gender_object),
			}),
			...(isNotNullable(this.formValue.nationality_object?._id) && {
				nationality: this.convertToOption(this.formValue.nationality_object),
			}),
			...(isNotNullable(this.formValue.highest_education_object?._id) && {
				highest_education: this.convertToOption(this.formValue.highest_education_object),
			}),
		};
		if (this.formValue && this.formValue.cv) {
			this.filesUploaded.cvUploaded = true;
		}
	}

	convertToOption(data: { _id: string; translations?: Translation }): Option {
		return { id: -1, key: data._id, value: data.translations?.[this.language]?.job_seeker || '' };
	}

	prepareCandidateData(): CandidateData {
		const submittedFormValue = this.form.getRawValue();
		const {
			expected_monthly_salary_percentage_range,
			first_name,
			last_name,
			date_of_birth,
			highest_education,
			nationality,
			current_country_of_residence,
			current_city_of_residence,
			years_of_experience,
			current_salary,
			expected_monthly_salary,
			availability,
			mobile_number,
			email,
			visa_status,
			visa_expiry_date,
			profile_picture,
			job_title,
			sector_experience,
			gender,
			summary,
			cv,
		} = submittedFormValue || {};

		const isWithCvTraceId = this.websiteSettings.automatic_parsing_cv_enabled && cv;
		if (isWithCvTraceId) {
			this.generateCvTraceId();
		}

		return {
			first_name,
			last_name,
			date_of_birth: yearMonthDay(date_of_birth),
			nationality,
			highest_education,
			...(this.certificates.length && { certificates: this.certificates }),
			current_country_of_residence,
			current_city_of_residence,
			years_of_experience,
			last_month_salary: current_salary,
			expected_monthly_salary,
			availability: yearMonthDay(availability),
			mobile_number,
			email,
			visa_status,
			...(visa_expiry_date && {
				visa_expiry_date: yearMonthDay(visa_expiry_date),
			}),
			profile_picture,
			cvs: cv ? [{ file: cv, default: true }] : [],
			job_title,
			sector_experience,
			gender,
			cv_link: cv,
			...(expected_monthly_salary_percentage_range && {
				expected_monthly_salary_percentage_range,
			}),
			summary,
			...(isWithCvTraceId && { cv_trace_id: this.cvTraceId }),
		};
	}

	upload(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			if (!this.filesUploaded.profilePictureUploaded || !this.filesUploaded.cvUploaded) {
				this.toastService.show(this.translateService.instant('agency.file_upload_not_complete'), {
					classname: 'bg-danger text-light',
				});
				return;
			}
			this.isLoading = true;
			let candidateData = this.prepareCandidateData();
			// remove nullable object properties
			candidateData = objectWithoutNullableData(candidateData);
			if (this.formValue && this.isAgency) {
				candidateData.job_post = this.jobPostId;
				this.uploadCV(candidateData, !!this.candidateId);
				return;
			}
			if (this.formValue) {
				this.modal.close(candidateData);
				return;
			}
			if (!this.isAgency) {
				this.formSubmitted.emit(candidateData);
				return;
			}
			candidateData.job_post = this.jobPostId;
			this.uploadCV(candidateData, !!this.candidateId);
		}
	}

	cancel(): void {
		this.isLoading = false;
		this.closeModal.emit();
		this.modal.dismiss();
	}

	uploadCV(candidateData: CandidateData, isConvert = false): void {
		if (!isConvert) {
			this.agencyService.applyToJob(candidateData, !!this.websiteSettings?.apply_new_agency_work_flow).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(this.translateService.instant('agency.cv_uploaded_successfully'), {
						classname: 'bg-success text-light',
					});
					this.modal.close();
				},
				_ => (this.isLoading = false),
			);
		} else {
			this.agencyService.convertAgencyCandidate(this.candidateId, candidateData).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(this.translateService.instant('agency.candidate_converted_successfully'), {
						classname: 'bg-success text-light',
					});
					this.modal.close();
				},
				_ => (this.isLoading = false),
			);
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (this.websiteSettings?.apply_new_agency_work_flow) {
			this.isEmailRequired = !!((this.isAgency && this.candidateId) || !this.isAgency);
		}
	}

	cancelPopulatingCv(): void {
		this.registrationFormService
			.cancelPopulatingCv({
				cvTraceId: this.cvTraceId,
			})
			.subscribe();
	}

	generateCvTraceId(): void {
		this.cvTraceId = Math.random().toString();
	}
}
