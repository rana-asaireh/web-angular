import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DYNAMIC_DOCUMENT, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { EMAIL_ACTION, USER_ACTION } from '@shared/constants/stages';
import { IN_CHARGE } from '@shared/constants/users';
import { InchargeFormModel } from '@shared/models/checklist.mode';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { CheckListItem, CustomEmail } from '@shared/models/stages.model';
import { AlertTemplate } from '@shared/models/templates';

@Component({
	selector: 'hyr-custom-emails-checklist',
	templateUrl: './custom-emails-checklist.component.html',
	styleUrls: ['./custom-emails-checklist.component.scss'],
})
export class CustomEmailsChecklistComponent implements OnChanges {
	@Input() form = new FormGroup({});
	@Input() itemObject: CheckListItem | null = null;
	@Input() customEmailsOptions?: Option[];
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	IN_CHARGE = IN_CHARGE;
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
	inchargeLevel2CustomEmailCheckbox: DynamicInput = {
		key: 'incharge_level2_custom_email_enabled',
		label: 'settings.stages_builder.incharge_level2_custom_email_enabled',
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
	inchargeCandidateLevel2CustomEmailCheckbox: DynamicInput = {
		key: 'incharge_candidate_level2_custom_email_enabled',
		label: 'settings.stages_builder.incharge_candidate_second_level_custom_email_enabled',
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
		config: {},
	};
	medicalCheckupHospitalCustomEmail: DynamicInput = {
		key: 'medical_checkup_hospital_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.medical_checkup_hospital_custom_email',
		options: [],
		config: {},
	};
	moveNextStageCandidateCustomEmail: DynamicInput = {
		key: 'move_next_stage_candidate_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_candidate_custom_email',
		options: [],
		config: { removeControllerOnDestroy: true },
		validations: { exists: true },
	};
	inchargeCandidateLevel2CandidateCustomEmail: DynamicInput = {
		key: 'incharge_level2_candidate_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.incharge_second_level_candidate_custom_email',
		options: [],
		config: {},
	};
	moveNextStageInchargeCustomEmail: DynamicInput = {
		key: 'move_next_stage_incharge_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_incharge_custom_email',
		options: [],
		config: {},
	};
	moveNextStageInchargeSecondLevelCustomEmail: DynamicInput = {
		key: 'move_next_stage_incharge_second_Level_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_incharge_second_Level_custom_email',
		options: [],
		config: {},
	};
	sharedWithAgencyCustomEmail: DynamicInput = {
		key: 'shared_with_agency_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.shared_with_agency_custom_email',
		options: [],
		config: {},
	};
	sendMovedtoNextInChargeCustomEmailCheckbox: DynamicInput = {
		key: 'checklist_next_incharge_custom_email_enabled',
		label: 'settings.stages_builder.checklist_next_incharge_custom_email_enabled',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	sendMovedtoNextInChargeCustomEmail: DynamicInput = {
		key: 'checklist_next_incharge_custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.move_next_stage_incharge_custom_email',
		options: [],
		config: {},
	};
	keyReference = 0;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.customEmailsOptions.currentValue && this.customEmailsOptions) {
			this.sharedWithAgencyCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageCandidateCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageInchargeCustomEmail.options = this.customEmailsOptions;
			this.moveNextStageInchargeSecondLevelCustomEmail.options = this.customEmailsOptions;
			this.medicalCheckupCandidateCustomEmail.options = this.customEmailsOptions;
			this.medicalCheckupHospitalCustomEmail.options = this.customEmailsOptions;
			this.inchargeCandidateLevel2CandidateCustomEmail.options = this.customEmailsOptions;
			this.sendMovedtoNextInChargeCustomEmail.options = this.customEmailsOptions;
			this.setRequiredValidatorForControl(this.moveNextStageCandidateCustomEmail.key);
			if (this.itemObject) {
				this.initializeFormData();
				this.patchValue();
			}
			this.keyReference = Math.random();
		}
	}

	setRequiredValidatorForControl(controlKey: string): void {
		const control = this.form.get(controlKey);
		if (!!control) {
			control.setValidators(Validators.required);
			control.updateValueAndValidity();
		}
	}

	// TODO : remove the initialization
	initializeFormData(): void {
		this.form.addControl('shared_with_agency_custom_email', new FormControl(''));
		this.form.addControl('move_next_stage_incharge_custom_email', new FormControl(''));
		this.form.addControl('move_next_stage_incharge_second_Level_custom_email', new FormControl(''));
		this.form.addControl('move_next_stage_candidate_custom_email', new FormControl(''));
		this.form.addControl('medical_checkup_hospital_custom_email', new FormControl(''));
		this.form.addControl('medical_checkup_candidate_custom_email', new FormControl(''));
		this.form.addControl('agency_custom_email_enabled', new FormControl(''));
		this.form.addControl('incharge_custom_email_enabled', new FormControl(''));
		this.form.addControl('incharge_level2_custom_email_enabled', new FormControl(''));
		this.form.addControl('incharge_candidate_custom_email_enabled', new FormControl(''));
		this.form.addControl('medical_checkup_cutom_email_enabled', new FormControl(''));
		this.form.addControl('incharge_candidate_level2_custom_email_enabled', new FormControl(''));
		this.form.addControl('checklist_next_incharge_custom_email_enabled', new FormControl(''));
		this.form.addControl('incharge_level2_candidate_custom_email', new FormControl(''));
		this.form.addControl('checklist_next_incharge_custom_email', new FormControl(''));
	}

	patchValue(): void {
		const inchargeCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
			level: 1,
			send_to: USER_ACTION.INCHARGE,
		});
		const inchargeLevel2CustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
			level: 2,
			send_to: USER_ACTION.INCHARGE,
		});
		const secondInchargeCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
			level: 2,
			send_to: USER_ACTION.INCHARGE,
		});
		const moveToNextStageCandidateCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MOVE_TO_NEXT_STAGE,
			send_to: USER_ACTION.CANDIDATE,
		});
		const sharedWithAgencyCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.SHARE_WITH_AGENCY,
		});
		const medicalCheckupHospitalCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MEDICAL_CHECKUP,
			send_to: USER_ACTION.HOSPITAL,
		});
		const medicalCheckupCandidateCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.MEDICAL_CHECKUP,
			send_to: USER_ACTION.CANDIDATE,
		});
		const inchargeLevel2CandidateCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.CANDIDATE_INCHARGE_LEVEL_2,
			send_to: USER_ACTION.CANDIDATE,
		});
		const nextInchargeCustomEmail = this.findCustomEmailFromAction({
			action: EMAIL_ACTION.CHECKLIST_NEXT_INCHARGE,
			send_to: USER_ACTION.INCHARGE,
		});
		this.form?.patchValue({
			incharge_candidate_custom_email_enabled: !!moveToNextStageCandidateCustomEmail,
			incharge_candidate_level2_custom_email_enabled: !!inchargeLevel2CandidateCustomEmail,
			checklist_next_incharge_custom_email_enabled: !!nextInchargeCustomEmail,
			incharge_custom_email_enabled: !!inchargeCustomEmail,
			incharge_level2_custom_email_enabled: !!inchargeLevel2CustomEmail,
			medical_checkup_cutom_email_enabled: !!(
				medicalCheckupHospitalCustomEmail || medicalCheckupCandidateCustomEmail
			),
			agency_custom_email_enabled: !!sharedWithAgencyCustomEmail,
			move_next_stage_incharge_custom_email: inchargeCustomEmail?._id || inchargeCustomEmail,
			move_next_stage_incharge_second_Level_custom_email:
				secondInchargeCustomEmail?._id || secondInchargeCustomEmail,
			move_next_stage_candidate_custom_email:
				moveToNextStageCandidateCustomEmail?._id || moveToNextStageCandidateCustomEmail,
			shared_with_agency_custom_email: sharedWithAgencyCustomEmail?._id || sharedWithAgencyCustomEmail,
			medical_checkup_hospital_custom_email:
				medicalCheckupHospitalCustomEmail?._id || medicalCheckupHospitalCustomEmail,
			medical_checkup_candidate_custom_email:
				medicalCheckupCandidateCustomEmail?._id || medicalCheckupCandidateCustomEmail,
			incharge_level2_candidate_custom_email:
				inchargeLevel2CandidateCustomEmail?._id || inchargeLevel2CandidateCustomEmail,
			checklist_next_incharge_custom_email: nextInchargeCustomEmail?._id || nextInchargeCustomEmail,
		});
		this.addCurrentOption(this.sharedWithAgencyCustomEmail, sharedWithAgencyCustomEmail);
		this.addCurrentOption(this.moveNextStageInchargeCustomEmail, inchargeCustomEmail);
		this.addCurrentOption(this.moveNextStageInchargeSecondLevelCustomEmail, secondInchargeCustomEmail);
		this.addCurrentOption(this.moveNextStageCandidateCustomEmail, moveToNextStageCandidateCustomEmail);
		this.addCurrentOption(this.medicalCheckupHospitalCustomEmail, medicalCheckupHospitalCustomEmail);
		this.addCurrentOption(this.medicalCheckupCandidateCustomEmail, medicalCheckupCandidateCustomEmail);
		this.addCurrentOption(this.inchargeCandidateLevel2CandidateCustomEmail, inchargeLevel2CandidateCustomEmail);
		this.addCurrentOption(this.sendMovedtoNextInChargeCustomEmail, nextInchargeCustomEmail);
		this.keyReference = Math.random();
	}

	findCustomEmailFromAction({
		action,
		send_to,
		level = 0,
	}: {
		action: string;
		send_to?: string;
		level?: number;
	}): AlertTemplate {
		const customEmailArray = this.itemObject?.custom_emails?.find(
			(emailAction: CustomEmail) =>
				emailAction.action === action && (send_to ? emailAction.send_to === send_to : true),
		);
		if (level) {
			return customEmailArray?.email_list?.find(email => email.level === level)?.email as AlertTemplate;
		}

		return customEmailArray?.email_list?.[0]?.email as AlertTemplate;
	}

	addCurrentOption(input: DynamicInput, email: AlertTemplate): void {
		if (input.config && email) {
			input.config.currentOption = { id: -1, key: email?._id, value: email?.name };
		}
	}

	candidateCustomEmailValidation(data: { candidateCustomEmail?: boolean }): void {
		const emailControl = this.form.get('move_next_stage_candidate_custom_email');
		if (data) {
			emailControl?.setValidators(Validators.required);
		} else {
			emailControl?.clearValidators();
		}
		emailControl?.updateValueAndValidity();
	}

	get canShowInchargeEmailCheckbox(): boolean {
		const { level1_incharge, document, two_way_upload } = this.form?.value;
		const firstLevelInchargeTwoWayUpload = level1_incharge;
		return (
			((this.hasInchargeRecruiter || this.hasInchargeHiringManager || this.hasInchargeOfficer) &&
				(!document || !two_way_upload)) ||
			(document &&
				two_way_upload &&
				(firstLevelInchargeTwoWayUpload?.includes(IN_CHARGE.RECRUITER) ||
					firstLevelInchargeTwoWayUpload?.includes(IN_CHARGE.HIRING_MANAGER) ||
					firstLevelInchargeTwoWayUpload?.includes(IN_CHARGE.OFFICER) ||
					firstLevelInchargeTwoWayUpload?.includes(IN_CHARGE.AGENCY)))
		);
	}

	get canShowMoveToNextInchargeUser(): boolean {
		const { inchargeLevels, two_way_upload, document } = this.form?.value;
		return inchargeLevels?.length > 1 && !two_way_upload && !document;
	}

	get hasInchargeRecruiter(): boolean {
		return this.form.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromRecruiter);
	}
	get hasInchargeHiringManager(): boolean {
		return this.form.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromHiringManager);
	}
	get hasInchargeCandidate(): boolean {
		return this.form.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromCandidate);
	}
	get hasInchargeAgency(): boolean {
		return this.form.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromAgency);
	}
	get hasInchargeOfficer(): boolean {
		return this.form.value.inchargeLevels?.some((incharge: InchargeFormModel) => incharge?.uploadFromOfficer);
	}
}
