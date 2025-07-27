import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { IN_CHARGE } from '@shared/constants/users';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Approver } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-edit-approvers-approver-item',
	templateUrl: './edit-approvers-approver-item.component.html',
})
export class EditApproversApproverItemComponent implements OnInit {
	@Input() approver!: Approver;
	@Input() formGroup!: FormGroup;
	@Input() officerOptions: Option[] = [];
	@Input() approverIndex = 0;
	@Input() allowedApprovers: string[] = [];
	@Input() inchargeOfficers: string[] = [];
	approverInput!: DynamicInput;
	officerApproverInput?: DynamicInput;
	approversList!: Option[];
	isOfficerInputExists = false;

	get hasOfficerApprover(): boolean {
		return (
			this.approver.approvers.includes(IN_CHARGE.OFFICER) ||
			!!this.formGroup.value?.[`approver_${this.approverIndex}`]?.includes(IN_CHARGE.OFFICER)
		);
	}

	ngOnInit(): void {
		this.filterOfficerApproversOptions();
		this.createApproverList();
		this.initializeInputs();
	}

	initializeInputs() {
		this.createApproverInput();
		if (!this.hasOfficerApprover) {
			return;
		}
		this.createOfficerApproverInput({ answer: this.getOfficerApproverInputDefaultAnswer() });
	}

	filterOfficerApproversOptions() {
		// only for first approver
		if (this.approverIndex) {
			return;
		}
		this.officerOptions = this.officerOptions.filter(({ _id }) => !this.inchargeOfficers?.includes(_id));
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
}
