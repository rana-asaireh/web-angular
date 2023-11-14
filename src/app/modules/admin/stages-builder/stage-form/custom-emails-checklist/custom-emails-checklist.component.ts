import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DYNAMIC_DOCUMENT, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-custom-emails-checklist',
	templateUrl: './custom-emails-checklist.component.html',
	styleUrls: ['./custom-emails-checklist.component.scss'],
})
export class CustomEmailsChecklistComponent implements OnChanges {
	@Input() form = new FormGroup({});
	@Input() customEmailsOptions?: Option[];
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	medicalCheckupCustomEmailCheckbox: DynamicInput = {
		key: 'medical_checkup_cutom_email_enabled',
		label: 'settings.stages_builder.medical_checkup_cutom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	inchargeCustomEmailCheckbox: DynamicInput = {
		key: 'incharge_custom_email_enabled',
		label: 'settings.stages_builder.incharge_custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	inchargeCandidateCustomEmailCheckbox: DynamicInput = {
		key: 'incharge_candidate_custom_email_enabled',
		label: 'settings.stages_builder.incharge_candidate_custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	agencyCustomEmailCheckbox: DynamicInput = {
		key: 'agency_custom_email_enabled',
		label: 'settings.stages_builder.agency_custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};

	medicalCheckupCandidateCustomEmail: DynamicInput = {
		key: 'medical_checkup_candidate_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.medical_checkup_candidate_custom_email',

		options: [],
	};
	medicalCheckupHospitalCustomEmail: DynamicInput = {
		key: 'medical_checkup_hospital_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.medical_checkup_hospital_custom_email',

		options: [],
	};
	moveNextStageCandidateCustomEmail: DynamicInput = {
		key: 'move_next_stage_candidate_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_candidate_custom_email',

		options: [],
	};
	moveNextStageInchargeCustomEmail: DynamicInput = {
		key: 'move_next_stage_incharge_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_incharge_custom_email',
		options: [],
	};
	moveNextStageInchargeSecondLevelCustomEmail: DynamicInput = {
		key: 'move_next_stage_incharge_second_Level_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_incharge_second_Level_custom_email',
		options: [],
	};
	sharedWithAgencyCustomEmail: DynamicInput = {
		key: 'shared_with_agency_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.shared_with_agency_custom_email',
		options: [],
	};

	keyReference = 0;
	constructor() {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.customEmailsOptions.currentValue && this.customEmailsOptions) {
			this.sharedWithAgencyCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageCandidateCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageInchargeCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageInchargeSecondLevelCustomEmail.options = this.customEmailsOptions;
			this.medicalCheckupCandidateCustomEmail.options = this.customEmailsOptions;
			this.medicalCheckupHospitalCustomEmail.options = this.customEmailsOptions;
			this.keyReference = Math.random();
		}
	}
}
