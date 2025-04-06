import { Component, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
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
	referrerFeedback: DynamicInput = {
		label: 'talent_acquisition.reference_feedback',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'referrer_feedback',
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

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.getReferenceCheckEasyApprovalDetails();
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
						this.isReferenceCheckEasyApprovalDetailsLoading = false;
					});
			},
			() => {
				this.isReferenceCheckEasyApprovalDetailsLoading = false;
			},
		);
	}

	onFeedbackSubmit() {
		this.isSubmitApiLoading = true;
		this.formGroup.markAllAsTouched();
		if (this.checklistId) {
			this.talentAcquisitionService
				.sendReferenceCheckEasyApprovalDetails({
					applicationId: this.applicationId,
					reference_email: this.referenceEmail,
					reference_feedback: this.formGroup.value.referrer_feedback,
					checklist_id: this.checklistId,
				})
				.subscribe(
					() => {
						if (this.referenceCheckEasyApprovalDetails) {
							this.referenceCheckEasyApprovalDetails.reference_feedback = this.formGroup.value.referrer_feedback;
						}
						this.isSubmitApiLoading = false;
					},
					() => {
						this.isSubmitApiLoading = false;
					},
				);
		}
	}

	navigateToLandingPage(): void {
		this.router.navigate(['/']);
	}
}
