import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { UsersService } from '@modules/admin/users/services/users.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { FinalApprovers } from '@shared/models/job-post.model';
import { MultiLevelApprovers } from '@shared/models/org-structure';

@Component({
	selector: 'hyr-org-structure-approvers',
	templateUrl: './org-structure-approvers.component.html',
	styleUrls: ['./org-structure-approvers.component.scss'],
})
export class OrgStructureApproversComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() approversObject?: MultiLevelApprovers;
	@Input() isMultiLevel = false;
	@Input() adminsOptionsList!: Option[];
	approversKey = 'approvers';
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 0,
		label: 'settings.offer_settings.number_of_approvers',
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
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		validations: {
			exists: true,
		},
	};

	constructor(private inputsGenerator: InputsGeneratorService, private usersService: UsersService) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			this.approversLevelsCounter.key,
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.initForm();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!!changes?.adminsOptionsList?.currentValue) {
			this.defaultApproverInput.options = this.adminsOptionsList;
			this.assignApproverOptionsToDropdowns();
		}
	}

	assignApproverOptionsToDropdowns(): void {
		this.approverInputs = this.approverInputs.map(input => {
			return { ...input, options: this.adminsOptionsList };
		});
	}

	initForm(): void {
		this.formGroup.addControl(this.approversKey, new FormArray([]));
		this.approversObject?.approvers?.length
			? this.populateApprovers()
			: !this.approversObject?.multi_level
			? this.addLevel()
			: null;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	populateApprovers(): void {
		let selectedApprovers: FinalApprovers[] = this.approversLevels;
		if (!this.isMultiLevel) {
			selectedApprovers = this.approversLevels?.slice(0, 1);
		}
		selectedApprovers?.forEach(({ admins }: FinalApprovers) => {
			this.addNewLevelGroup();
			const input = {
				...this.defaultApproverInput,
				validations: { exists: this.isMultiLevel },
			};
			input.answer = admins?.map(({ _id }) => _id) || [];
			input.config = {
				...(input.config || {}),
				currentOption: this.usersService.mapUsersToCurrentOptions(admins as any[]),
				appendToRelativeWrapper: true,
				dropdownPosition: 'auto',
			};
			this.approverInputs.push(input);
		});
		this.approversLevelsCounter.value = selectedApprovers?.length;
		this.formGroup.patchValue({
			[this.approversLevelsCounter.key]: selectedApprovers?.length,
		});
	}

	addLevel(): void {
		this.addNewLevelGroup();
		this.approverInputs.push({
			...this.defaultApproverInput,
			validations: { exists: this.isMultiLevel },
		});
	}

	addNewLevelGroup(): void {
		this.levels.push(new FormGroup({ order: new FormControl(this.levels.length) }));
	}

	resetLevels({ isMultiLevel }: { isMultiLevel: boolean }): void {
		this.approverInputs = [];
		const firstControlApproverUsers = this.levels?.at(0)?.value?.admins || [];
		const hasApproverUsers = !!firstControlApproverUsers?.length;
		this.levels.clear();
		if (!isMultiLevel || hasApproverUsers) {
			this.approverInputs = [
				{
					...this.defaultApproverInput,
					answer: firstControlApproverUsers,
					validations: { exists: isMultiLevel },
				},
			];
			this.levels.push(new FormGroup({ order: new FormControl(1) }));
		}
		const levelsCount = hasApproverUsers ? 1 : 0;
		this.approversLevelsCounter.value = levelsCount;
		this.formGroup.patchValue({
			[this.approversLevelsCounter.key]: levelsCount,
		});
	}

	removeLastLevel(): void {
		this.approverInputs.pop();
		this.levels.controls[this.levels.length - 1].reset();
		this.levels.removeAt(this.levels.length - 1);
	}

	get approversLevels(): FinalApprovers[] {
		return this.approversObject?.approvers || [];
	}

	get levels(): FormArray {
		return this.formGroup?.get(this.approversKey) as FormArray;
	}
}
