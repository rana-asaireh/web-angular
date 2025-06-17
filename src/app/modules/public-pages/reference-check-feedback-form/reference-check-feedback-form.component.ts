import { Component, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms'; // Import FormBuilder and Validators
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute, Router } from '@angular/router';
import { REFERENCE_CHECK_STATUS, ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';

@Component({
	selector: 'hyr-reference-check-feedback-form',
	templateUrl: './reference-check-feedback-form.component.html',
	styleUrls: ['./reference-check-feedback-form.component.scss'],
})
export class ReferenceCheckFeedbackFormComponent implements OnInit {
	formGroup = new FormGroup({});
	referenceCheckEasyApprovalDetails?: ReferenceCheckEasyApprovalDetails;
	companyName: DynamicInput = {
		label: 'talent_acquisition.company_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_company_name',
		validations: {
			exists: true,
		},
	};
	jobTitle: DynamicInput = {
		label: 'talent_acquisition.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_job_title',
		validations: {
			exists: true,
		},
	};
	mobileNumber: DynamicInput = {
		label: 'talent_acquisition.mobile_number',
		type: INPUT_BUILDER_TYPES.PHONE,
		key: 'reference_phone_number',
		validations: {
			exists: true,
		},
	};
	referrerFeedback: DynamicInput = {
		label: 'talent_acquisition.reference_feedback',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'reference_feedback',
		validations: {
			exists: true,
			min: 10,
			max: 256,
		},
	};
	applicationId = '';
	referenceEmail = '';
	checklistId = '';
	isSubmitApiLoading = false;
	isReferenceCheckEasyApprovalDetailsLoading = true;
	REFERENCE_CHECK_STATUS = REFERENCE_CHECK_STATUS;
	referenceSubmissionDate? = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private router: Router,
		private fb: FormBuilder,
	) {}

	ngOnInit(): void {
		this.initReferenceForm();
		this.getReferenceCheckEasyApprovalDetails();
	}

	initReferenceForm(): void {
		this.formGroup = this.fb.group({
			[this.companyName.key]: ['', Validators.required],
			[this.jobTitle.key]: ['', Validators.required],
			[this.mobileNumber.key]: ['', Validators.required],
			[this.referrerFeedback.key]: [
				'',
				[Validators.required, Validators.minLength(10), Validators.maxLength(MAX_INPUT_CHARACTERS_LIMIT)],
			],
		});
	}

	getReferenceCheckEasyApprovalDetails() {
		this.route.queryParams.subscribe(
			queryParams => {
				this.isReferenceCheckEasyApprovalDetailsLoading = true;
				const { application_id, reference_email, checklist_id } = queryParams || {};
				this.applicationId = application_id;
				this.referenceEmail = reference_email;
				this.checklistId = checklist_id;
				this.talentAcquisitionService
					.getReferenceCheckEasyApprovalDetails({
						applicationId: this.applicationId as string,
						reference_email: this.referenceEmail as string,
						checklist_id: this.checklistId,
					})
					.subscribe(data => {
						this.referenceCheckEasyApprovalDetails = data;
						if (this.referenceCheckEasyApprovalDetails?.reference_feedback) {
							this.formGroup.patchValue({
								[this.companyName.key]: this.referenceCheckEasyApprovalDetails.reference_company_name,
								[this.jobTitle.key]: this.referenceCheckEasyApprovalDetails.reference_job_title,
								[this.mobileNumber.key]: this.referenceCheckEasyApprovalDetails.reference_phone_number,
								[this.referrerFeedback.key]: this.referenceCheckEasyApprovalDetails.reference_feedback,
							});
							this.formGroup.disable();
						}
						this.referenceSubmissionDate = this.referenceCheckEasyApprovalDetails?.reference_submission_date;
						this.isReferenceCheckEasyApprovalDetailsLoading = false;
					});
			},
			() => {
				this.isReferenceCheckEasyApprovalDetailsLoading = false;
			},
		);
	}

	onFeedbackSubmit() {
		this.formGroup.markAllAsTouched();
		if (!(this.formGroup.valid && this.checklistId)) {
			return;
		}
		this.isSubmitApiLoading = true;
		this.talentAcquisitionService
			.sendReferenceCheckEasyApprovalDetails({
				applicationId: this.applicationId,
				reference_email: this.referenceEmail,
				reference_company_name: this.formGroup.value.reference_company_name,
				reference_job_title: this.formGroup.value.reference_job_title,
				reference_phone_number: this.formGroup.value.reference_phone_number,
				reference_feedback: this.formGroup.value.reference_feedback,
				checklist_id: this.checklistId,
			})
			.subscribe(
				() => {
					const referenceDetails = this.referenceCheckEasyApprovalDetails;
					if (referenceDetails) {
						const {
							reference_company_name,
							reference_job_title,
							reference_phone_number,
							reference_feedback,
						} = this.formGroup.value;

						referenceDetails.reference_company_name = reference_company_name;
						referenceDetails.job_title = reference_job_title;
						referenceDetails.reference_phone_number = reference_phone_number;
						referenceDetails.reference_feedback = reference_feedback;
						referenceDetails.status = REFERENCE_CHECK_STATUS.ACTIVE;
					}

					this.formGroup.disable();

					this.isSubmitApiLoading = false;
				},
				() => {
					this.isSubmitApiLoading = false;
				},
			);
	}

	navigateToLandingPage(): void {
		this.router.navigate(['/']);
	}
}
