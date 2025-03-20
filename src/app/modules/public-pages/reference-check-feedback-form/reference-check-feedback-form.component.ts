import { Component, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute } from '@angular/router';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';

@Component({
	selector: 'hyr-reference-check-feedback-form',
	templateUrl: './reference-check-feedback-form.component.html',
	styleUrls: ['./reference-check-feedback-form.component.scss'],
})
export class ReferenceCheckFeedbackFormComponent implements OnInit {
	formGroup = new FormGroup({});
	referenceCheckEasyApprovalDetails?: ReferenceCheckEasyApprovalDetails;
	referrerFeedback: DynamicInput = {
		label: 'talent_acquisition.feedback',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'referrer_feedback',
		validations: {
			exists: true,
			min: 10,
		},
	};
	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.getReferenceCheckEasyApprovalDetails();
	}

	getReferenceCheckEasyApprovalDetails() {
		this.route.queryParams.subscribe(queryParams => {
			this.talentAcquisitionService
				.getReferenceCheckEasyApprovalDetails({
					applicationId: queryParams.application_id as string,
					reference_email: queryParams.reference_email as string,
				})
				.subscribe(data => (this.referenceCheckEasyApprovalDetails = data));
		});
	}

	onFeedbackSubmit() {
		this.formGroup.markAllAsTouched();
	}
}
