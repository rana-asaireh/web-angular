import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { FinalApprovers } from '@shared/models/offer-requisition.model';
import { UsersList } from '@shared/models/user.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';

// TODO: Use SalaryRangeService to generate inputs
@Component({
	selector: 'hyr-approvers-form',
	templateUrl: './approvers-form.component.html',
	styleUrls: ['./approvers-form.component.scss'],
})
export class ApproversFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() approvers?: FinalApprovers[];
	@Input() fullWidth?: boolean;
	users: Admin[] = [];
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
		key: 'approvers',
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
		this.initForm();
		this.loadUsers();
	}

	loadUsers(): void {
		this.usersService.getUsersList().subscribe((users: AdminsList) => {
			this.users = users.docs;
			this.defaultApproverInput.options = this.users.map(({ _id, full_name }: Admin) => {
				return {
					_id,
					option: full_name,
				};
			});

			if (this.approvers?.length) {
				this.populateApprovers();
			}
		});
	}

	initForm(): void {
		this.formGroup.addControl(
			this.approversLevelsCounter.key,
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.formGroup.addControl('levels', new FormArray([]));
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	populateApprovers(): void {
		this.approvers?.forEach(({ approvers }: FinalApprovers) => {
			this.levels.push(new FormGroup({}));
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
		this.levels.push(new FormGroup({ order: new FormControl(this.levels.length) }));
		this.approverInputs.push({
			...this.defaultApproverInput,
		});
	}

	removeLastLevel(): void {
		this.approverInputs.pop();
		this.levels.controls[this.levels.length - 1].reset();
		this.levels.removeAt(this.levels.length - 1);
	}

	searchUsers($event: SearchEvent): void {
		this.usersService
			.getUsersList({
				name: $event.data?.term || '',
			})
			.subscribe((users: UsersList) => {
				$event.input.options = users.docs?.map(({ _id, full_name }, userIndex: number) => {
					return {
						id: userIndex,
						key: _id || '',
						value: full_name || '',
					};
				});
			});
	}
}
