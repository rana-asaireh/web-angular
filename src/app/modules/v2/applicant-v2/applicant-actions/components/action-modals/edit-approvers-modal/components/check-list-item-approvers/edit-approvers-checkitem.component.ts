import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Admin } from '@shared/models/admin.model';
import { Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem } from '@shared/models/stages.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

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

	constructor(private inputsGenerator: InputsGeneratorService, private currentUserService: CurrentUserService) {}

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
		const sendByEmailValues = [...(sendByEmail?.roles || []), ...(sendByEmail?.emails || [])];
		this.formGroup.addControl('send_attachment', new FormControl(!!sendByEmail?.send_attachment));
		this.formGroup.addControl('send_by_email_values', new FormControl(sendByEmailValues));
		this.formGroup.addControl('send_by_email_template', new FormControl(sendByEmail?.custom_email || null));
	}
}
