import { Component, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LONG_LIMIT } from '@shared/constants/inputs';
import { REFERENCE_CHECK_STATUS, ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';

@Component({
	selector: 'hyr-reference-check-feedback-form',
	templateUrl: './reference-check-feedback-form.component.html',
	styleUrls: ['./reference-check-feedback-form.component.scss'],
})
export class ReferenceCheckFeedbackFormComponent implements OnInit {
	formGroup = new FormGroup({});
	referenceCheckEasyApprovalDetails?: ReferenceCheckEasyApprovalDetails;
	referrerFeedback: DynamicInput = {
		label: 'talent_acquisition.reference_feedback',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'feedback',
		validations: {
			exists: true,
			min: 10,
			max: MAX_INPUT_CHARACTERS_LONG_LIMIT,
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

	get feedbacksArray(): FormArray {
		return this.formGroup.get('feedback') as FormArray;
	}

	initReferenceForm(): void {
		this.formGroup = this.fb.group({
			feedback: this.fb.array([]),
		});
	}

	private buildFeedbackControls(): void {
		this.feedbacksArray.clear();
		const questions = this.referenceCheckEasyApprovalDetails?.feedback_questions || [];
		const existingFeedback = this.referenceCheckEasyApprovalDetails?.reference_feedback || [];

		const controls = questions.map(({ order: orderQuestion }) => {
			const matchedQuestions = existingFeedback.find(({ order }) => order === orderQuestion);
			return this.fb.group({
				order: [orderQuestion],
				feedback: [
					matchedQuestions?.feedback || '',
					[
						Validators.required,
						Validators.minLength(10),
						Validators.maxLength(MAX_INPUT_CHARACTERS_LONG_LIMIT),
					],
				],
			});
		});
		controls.forEach(control => this.feedbacksArray.push(control));

		if (existingFeedback?.length > 0) {
			this.formGroup.disable();
		}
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
					.subscribe(
						data => {
							this.referenceCheckEasyApprovalDetails = data;
							if (this.referenceCheckEasyApprovalDetails) {
								this.buildFeedbackControls();
								this.referenceSubmissionDate = this.referenceCheckEasyApprovalDetails.reference_submission_date;
							}
							this.isReferenceCheckEasyApprovalDetailsLoading = false;
						},
						() => {
							this.isReferenceCheckEasyApprovalDetailsLoading = false;
						},
					);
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
				reference_feedback: this.feedbacksArray.value,
				checklist_id: this.checklistId,
				submitted_by_reference: true,
			})
			.subscribe(
				() => {
					const referenceDetails = this.referenceCheckEasyApprovalDetails;
					if (referenceDetails) {
						const {
							reference_company_name,
							reference_job_title,
							reference_phone_number,
							feedback,
						} = this.formGroup.value;

						referenceDetails.reference_company_name = reference_company_name;
						referenceDetails.job_title = reference_job_title;
						referenceDetails.reference_phone_number = reference_phone_number;
						referenceDetails.reference_feedback = feedback;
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
