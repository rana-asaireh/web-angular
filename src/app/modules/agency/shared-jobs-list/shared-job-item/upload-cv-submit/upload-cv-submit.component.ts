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
	@Input() isNominee = false;
	@Input() emailDisabled = false;
	@Input() jobPostId = '';
	@Input() candidateId = '';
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

	constructor(
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private toastService: ToastService,
		private agencyService: AgencyService,
		public modal: NgbActiveModal,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private technicalSettingsService: TechnicalSettingsService,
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
		this.agencyService.getAgencyCandidate(this.candidateId).subscribe(data => {
			this.formValue = {
				first_name: data.first_name,
				last_name: data.last_name,
				email: data.email,
				job_title: data.job_title,
				gender: data.gender?._id,
				nationality: data.nationality?._id,
				highest_education: data.highest_education?._id,
				years_of_experience: data.years_of_experience,
				mobile_number: data.mobile_number,
				profile_picture: data.profile_picture,
				cv: data.cv_link,
			};

			this.currentOptions = {
				...(isNotNullable(data.gender?._id) && { gender: this.convertToOption(data.gender) }),
				...(isNotNullable(data.nationality?._id) && { nationality: this.convertToOption(data.nationality) }),
				...(isNotNullable(data.highest_education?._id) && {
					highest_education: this.convertToOption(data.highest_education),
				}),
			};
			if (this.formValue && this.formValue.cv) {
				this.filesUploaded.cvUploaded = true;
			}
		});
	}

	convertToOption(data: { _id: string; translations?: Translation }): Option {
		return { id: -1, key: data._id, value: data.translations?.[this.language]?.job_seeker };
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
			const submittedFormValue = this.form.getRawValue();
			const { expected_monthly_salary_percentage_range } = submittedFormValue;
			let candidateData: CandidateData = {
				first_name: submittedFormValue.first_name,
				last_name: submittedFormValue.last_name,
				date_of_birth: yearMonthDay(submittedFormValue.date_of_birth),
				nationality: submittedFormValue.nationality,
				highest_education: submittedFormValue.highest_education,
				...(this.certificates.length && { certificates: this.certificates }),
				current_country_of_residence: submittedFormValue.current_country_of_residence,
				current_city_of_residence: submittedFormValue.current_city_of_residence,
				years_of_experience: submittedFormValue.years_of_experience,
				last_month_salary: submittedFormValue.current_salary,
				expected_monthly_salary: submittedFormValue.expected_monthly_salary,
				availability: yearMonthDay(submittedFormValue.availability),
				mobile_number: submittedFormValue.mobile_number,
				email: submittedFormValue.email,
				visa_status: submittedFormValue.visa_status,
				...(submittedFormValue.visa_expiry_date && {
					visa_expiry_date: yearMonthDay(submittedFormValue.visa_expiry_date),
				}),
				profile_picture: submittedFormValue.profile_picture,
				cvs: submittedFormValue.cv ? [{ file: submittedFormValue.cv, default: true }] : [],
				job_title: submittedFormValue.job_title,
				sector_experience: submittedFormValue.sector_experience,
				gender: submittedFormValue.gender,
				cv_link: submittedFormValue.cv,
				...(expected_monthly_salary_percentage_range && {
					expected_monthly_salary_percentage_range,
				}),
				summary: submittedFormValue.summary,
			};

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
}
