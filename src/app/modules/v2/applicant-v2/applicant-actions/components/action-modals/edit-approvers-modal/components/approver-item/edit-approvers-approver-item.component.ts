import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DYNAMIC_DOCUMENT, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { IN_CHARGE } from '@shared/constants/users';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem } from '@shared/models/stages.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-edit-approvers-approver-item',
	templateUrl: './edit-approvers-approver-item.component.html',
})
export class EditApproversApproverItemComponent implements OnInit, OnChanges {
	@Input() approver!: Approver;
	@Input() formGroup!: FormGroup;
	@Input() officerOptions: Option[] = [];
	@Input() approverIndex = 0;
	@Input() allowedApprovers: string[] = [];
	@Input() checkItem!: CheckListItem;
	@Input() checkListFormGroup!: FormGroup;
	@Input() customEmailOptions: Option[] = [];
	approverInput!: DynamicInput;
	officerApproverInput?: DynamicInput;
	approversList!: Option[];
	sendDynamicDocAttachmentInput: DynamicInput = {
		key: 'send_attachment',
		label: 'settings.stages_builder.include_attachments',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};
	sendByEmailTemplateInput: DynamicInput = {
		key: 'send_by_email_template',
		label: 'settings.stages_builder.custom_email',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			isSearchable: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
			removeControllerOnDestroy: true,
		},
	};
	dynamicDocEmailsInput: DynamicInput = {
		key: 'dynamic_doc_emails',
		label: 'settings.stages_builder.dynamic_doc_emails',
		placeholder: 'settings.stages_builder.dynamic_doc_emails_placeholder',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			addTag: this.usersService.validateEmail,
			multiple: true,
			isSearchable: true,
		},
		options: this.stagesBuilderService.buildSendByEmailOptions(),
	};
	isOfficerInputExists = false;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	ADMIN_ROLES = ADMIN_ROLES;

	constructor(
		private usersService: UsersService,
		private stagesBuilderService: StagesBuilderService,
		public currentUserService: CurrentUserService,
	) {}

	get hasOfficerApprover(): boolean {
		return (
			this.approver.approvers.includes(IN_CHARGE.OFFICER) ||
			!!this.formGroup.value?.[`approver_${this.approverIndex}`]?.includes(IN_CHARGE.OFFICER)
		);
	}

	ngOnInit(): void {
		this.createApproverList();
		this.initializeInputs();
		this.initializeSendByEmailInputs();
		this.dynamicDocEmailsInput.options = this.stagesBuilderService.buildSendByEmailOptions();
	}

	ngOnChanges(): void {
		this.sendByEmailTemplateInput = {
			...this.sendByEmailTemplateInput,
			options: this.customEmailOptions ?? [],
		};
	}

	initializeInputs() {
		this.createApproverInput();
		if (!this.hasOfficerApprover) {
			return;
		}
		this.createOfficerApproverInput({ answer: this.getOfficerApproverInputDefaultAnswer() });
	}

	onApproverChanged({ value }: { value: string[] }): void {
		const hasOfficer = value.includes(IN_CHARGE.OFFICER);
		if (hasOfficer && !this.isOfficerInputExists) {
			this.createOfficerApproverInput();
			return;
		}

		if (!hasOfficer && this.isOfficerInputExists) {
			this.removeOfficerApproverInput();
		}
	}

	createApproverList(): void {
		let approversList = Object.values(IN_CHARGE);
		if (!this.approverIndex && !!this.allowedApprovers.length) {
			approversList = approversList.filter(approver => this.allowedApprovers.includes(approver));
		}
		this.approversList = approversList.map(
			(approver): Option => ({
				_id: approver,
				option: approver,
			}),
		);
	}

	getApproverInputDefaultAnswer(): string[] {
		return this.approver.approvers || [];
	}

	getOfficerApproverInputDefaultAnswer(): string[] {
		return ((this.approver.officer_approvers || []) as unknown) as string[];
	}

	createApproverInput() {
		this.approverInput = {
			key: `approvers`,
			label: 'talent_acquisition.approver',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			answer: this.getApproverInputDefaultAnswer(),
			validations: {
				exists: true,
			},
			config: {
				multiple: true,
				hideTopLabel: false,
				removeControllerOnDestroy: true,
				labelTranslationVariables: {
					index: this.approverIndex + 1,
				},
				appendToRelativeWrapper: true,
				dropdownPosition: 'auto',
			},
			options: this.approversList,
		};
	}

	createOfficerApproverInput({ answer = [] }: { answer?: string[] } = {}) {
		this.officerApproverInput = {
			key: `officer_approvers`,
			label: `settings.roles.Officer`,
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			answer,
			validations: {
				exists: true,
			},
			config: {
				multiple: true,
				removeControllerOnDestroy: true,
				appendToRelativeWrapper: true,
				dropdownPosition: 'auto',
			},
			options: this.officerOptions,
		};

		this.isOfficerInputExists = true;
	}

	removeOfficerApproverInput() {
		this.officerApproverInput = undefined;
		this.isOfficerInputExists = false;
	}

	initializeSendByEmailInputs(): void {
		const result = this.stagesBuilderService.initializeSendByEmailInputs(
			this.checkListFormGroup,
			this.sendDynamicDocAttachmentInput,
			this.dynamicDocEmailsInput,
			this.sendByEmailTemplateInput,
		);
		this.sendDynamicDocAttachmentInput = result.sendDynamicDocAttachmentInput;
		this.dynamicDocEmailsInput = result.dynamicDocEmailsInput;
		this.sendByEmailTemplateInput = result.sendByEmailTemplateInput;
	}
}
