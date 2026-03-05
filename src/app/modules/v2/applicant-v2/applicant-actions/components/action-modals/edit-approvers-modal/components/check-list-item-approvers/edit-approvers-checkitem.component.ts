import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Admin } from '@shared/models/admin.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem } from '@shared/models/stages.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { UsersService } from '@modules/admin/users/services/users.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';

@Component({
	selector: 'hyr-edit-approvers-checkitem',
	templateUrl: './edit-approvers-checkitem.component.html',
})
export class EditApproversCheckItemComponent implements OnInit {
	@Input() checkItem!: CheckListItem;
	@Input() formGroup!: FormGroup;
	@Input() officerOptions: Option[] = [];
	counterInput!: Counter;
	approversLevels!: Approver[];
	notifyUsersInput?: DynamicInput;
	sendByEmailValuesInput?: DynamicInput;
	sendByEmailOfficerInput?: DynamicInput;
	shouldShowSendByEmailOfficers = false;
	ADMIN_ROLES = ADMIN_ROLES;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public currentUserService: CurrentUserService,
		private stagesBuilderService: StagesBuilderService,
		private usersService: UsersService,
	) {}

	get approversListFormArray(): FormArray {
		return this.formGroup.get('approversList') as FormArray;
	}

	ngOnInit(): void {
		this.intializeApprovers();
		this.createApproversListFormArray();
		this.initializeCounterInput();
		if (this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE)) {
			this.initializeSendByEmailFormControls();
		}
	}

	intializeApprovers() {
		this.approversLevels = this.checkItem?.can_confirm?.filter(({ approvers }: Approver) => approvers.length);
	}

	initializeCounterInput() {
		this.counterInput = new Counter({
			key: `approvers_counter`,
			value: this.approversListFormArray.length,
			label: 'settings.offer_settings.number_of_approvers',
			validation: {
				required: true,
			},
			config: {
				isDisabled: false,
				removeControllerOnDestroy: true,
			},
		});

		this.formGroup.addControl('approvers_counter', this.inputsGenerator.generateFormControl(this.counterInput));
	}

	addLevel(): void {
		this.approversLevels.push({ approvers: [] as string[], officer_approvers: [] as Admin[] } as Approver);
		this.approversListFormArray.push(new FormGroup({}));
	}

	removeLastLevel(): void {
		this.approversLevels.pop();
		this.approversListFormArray.removeAt(this.approversListFormArray.length - 1);
	}

	geApproversListFormGroup({ approverIndex }: { approverIndex: number }): FormGroup {
		return this.approversListFormArray.at(approverIndex) as FormGroup;
	}

	createApproversListFormArray() {
		this.formGroup.addControl(
			'approversList',
			new FormArray((this.approversLevels || []).map(() => new FormGroup({}))),
		);
	}

	//as Back end need
	initializeSendByEmailFormControls(): void {
		const sendByEmail = this.checkItem?.send_by_email;
		const sendByEmailValues = [...(sendByEmail?.roles || []), ...(sendByEmail?.emails || [])].filter(Boolean);
		const notifyEmployeesDefault = !!sendByEmailValues.length;
		this.formGroup.addControl('notify_users', new FormControl(notifyEmployeesDefault));
		this.formGroup.addControl('send_attachment', new FormControl(!!sendByEmail?.send_attachment));
		this.formGroup.addControl('send_by_email_values', new FormControl(sendByEmailValues));
		this.formGroup.addControl('send_by_email_template', new FormControl(sendByEmail?.custom_email || null));
		this.formGroup.addControl('send_by_email_officers', new FormControl(sendByEmail?.officer_ids || []));
		this.initNotifyUsersInput({ defaultValue: notifyEmployeesDefault });
		this.initSendByEmailValuesInput({ values: sendByEmailValues });
		this.initSendByEmailOfficerInput({ values: sendByEmail?.officer_ids || [] });
		this.shouldShowSendByEmailOfficers = sendByEmailValues.includes(STAKEHOLDERS_USERS_TYPES.OFFICER);
		this.updateSendByEmailOfficersValidators();
		this.formGroup.get('notify_users')?.valueChanges.subscribe(() => this.updateSendByEmailOfficersValidators());
	}

	initNotifyUsersInput({ defaultValue }: { defaultValue: boolean }): void {
		this.notifyUsersInput = {
			key: 'notify_users',
			label: 'settings.stages_builder.notify_users',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: defaultValue,
			config: {
				hideTopLabel: true,
			},
		};
	}

	initSendByEmailValuesInput({ values }: { values: string[] }): void {
		const baseInput: DynamicInput = {
			key: 'send_by_email_values',
			label: 'settings.stages_builder.emails',
			placeholder: 'settings.stages_builder.emails_placeholder',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			config: {
				addTag: this.usersService.validateEmail,
				multiple: true,
				isSearchable: true,
				dropdownPosition: 'auto',
				appendToRelativeWrapper: true,
			},
			options: this.stagesBuilderService.buildSendByEmailOptions(),
		};
		this.sendByEmailValuesInput = this.stagesBuilderService.buildSendByEmailsInput({
			values,
			currentInput: baseInput,
		});
	}

	initSendByEmailOfficerInput({ values }: { values: string[] }): void {
		this.sendByEmailOfficerInput = {
			key: 'send_by_email_officers',
			label: 'talent_acquisition.onboarding_officer',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.officerOptions,
			config: {
				multiple: true,
				isSearchable: true,
				removeControllerOnDestroy: true,
			},
			validations: {
				exists: true,
			},
			answer: values?.length ? values : undefined,
		};
	}

	sendByEmailValuesChanged($event: { id?: string[]; event?: { id?: string[] } }): void {
		const selectedValues = $event?.event?.id || $event?.id || [];
		this.shouldShowSendByEmailOfficers = selectedValues.includes(STAKEHOLDERS_USERS_TYPES.OFFICER);
		this.updateSendByEmailOfficersValidators();
	}

	updateSendByEmailOfficersValidators(): void {
		const control = this.formGroup.get('send_by_email_officers');
		if (!control) {
			return;
		}
		if (this.shouldShowSendByEmailOfficers) {
			control.setValidators([Validators.required]);
		} else {
			control.setValue([]);
			control.clearValidators();
		}
		control.updateValueAndValidity();
	}
}
