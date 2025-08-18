import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { UsersService } from '@modules/admin/users/services/users.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FinalApprovers } from '@shared/models/offer-requisition.model';

@Component({
	selector: 'hyr-org-structure-approvers',
	templateUrl: './org-structure-approvers.component.html',
	styleUrls: ['./org-structure-approvers.component.scss'],
})
export class OrgStructureApproversComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() approvers?: FinalApprovers[];
	@Input() isMultiLevel = false;
	@Input() formKey = 'approvers';
	approversKey = this.formKey;
	fullWidth = false;
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 0,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
		},
	});
	approverInputs: DynamicInput[] = [];
	defaultApproverInput: DynamicInput = {
		key: 'admins',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
			hideTopLabel: true,
		},
		validations: {
			exists: true,
		},
	};

	constructor(private inputsGenerator: InputsGeneratorService, private usersService: UsersService) {}

	ngOnInit(): void {
		this.initForm();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!changes?.isMultiLevel?.currentValue && this.formGroup?.get(this.approversKey)) {
			this.resetLevels();
		}
	}

	initForm(): void {
		this.formGroup.addControl(
			this.approversLevelsCounter.key,
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.formGroup.addControl(this.approversKey, new FormArray([]));
	}

	get levels(): FormArray {
		return this.formGroup.get(this.approversKey) as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	populateApprovers(): void {
		if (!this.isMultiLevel) {
			this.approvers = this.approvers?.slice(0, 1);
		}
		this.approvers?.forEach(({ approvers }: FinalApprovers) => {
			this.addNewLevelGroup();
			const input = {
				...this.defaultApproverInput,
			};
			input.answer = approvers?.map(({ _id }) => _id) || [];
			input.config = {
				...(input.config || {}),
				currentOption: this.usersService.mapUsersToCurrentOptions(approvers),
			};
			this.approverInputs.push(input);
		});
		this.formGroup.patchValue({
			[this.approversLevelsCounter.key]: this.approvers?.length,
		});
	}

	addLevel(): void {
		this.addNewLevelGroup();
		this.approverInputs.push({
			...this.defaultApproverInput,
		});
	}

	addNewLevelGroup(): void {
		this.levels.push(new FormGroup({ order: new FormControl(this.levels.length) }));
	}

	resetLevels(): void {
		this.approverInputs = [
			{
				...this.defaultApproverInput,
			},
		];
		this.levels.clear();
		this.levels.push(new FormGroup({ order: new FormControl(1) }));
		this.formGroup.patchValue({
			[this.approversLevelsCounter.key]: 1,
		});
	}

	removeLastLevel(): void {
		this.approverInputs.pop();
		this.levels.controls[this.levels.length - 1].reset();
		this.levels.removeAt(this.levels.length - 1);
	}
}
