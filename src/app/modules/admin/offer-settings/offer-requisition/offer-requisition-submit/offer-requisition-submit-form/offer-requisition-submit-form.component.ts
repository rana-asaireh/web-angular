import { ChangeDetectorRef, Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FinalApprovers, OfferRequisition } from '@shared/models/offer-requisition.model';
import { User } from '@shared/models/user.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { OFFER_REQUISITION_TYPE } from '@shared/constants/stages';

@Component({
	selector: 'hyr-offer-requisition-submit-form',
	templateUrl: './offer-requisition-submit-form.component.html',
	styleUrls: ['./offer-requisition-submit-form.component.scss'],
})
export class OfferRequisitionSubmitFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() type: string | null = '';
	@Input() loading = false;
	@Input() currentOfferRequisition: OfferRequisition | undefined;
	@Input() inRange = false;
	users = [];
	selectedUsers: any[] = [];
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 1,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
		},
	});

	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
		value: '',
		placeholder: 'others.select',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			multiple: true,
			isSearchable: true,
			currentOption: [],
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
		private fullName: FullNamePipe,
		private usersService: UsersService,
	) {}

	ngOnInit(): void {
		this.loadUsers();
		this.formGroup.addControl(
			'approversLevelsCounter',
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.setApprvoers();

		this.formGroup.addControl(
			'levels',
			new FormArray([
				new FormGroup({
					approvers: this.inputsGenerator.generateFormControl(this.approvers),
				}),
			]),
		);

		this.formGroup.addControl('org_structure', new FormControl(true));
		if (this.currentOfferRequisition) {
			this.populateOfferRequisitionData();
		}
		this.updateSelectedUsers();
	}

	updateSelectedUsers(): void {
		this.selectedUsers = [];
		this.formGroup.value.levels?.forEach((level: { approvers: User[] }) => {
			if (level.approvers) {
				level.approvers?.forEach(approver => {
					if (approver) {
						this.selectedUsers.push(approver);
					}
				});
			}
		});
		this.setApprvoers();

		/* commented the code below in case to reuse it again, it's removing the duplication of approvers in case if there is no need
		to duplicate approvers in multiple levels */
		// this.approvers.options = this.approvers.options?.filter((option: { key: string }) => {
		// 	return this.selectedUsers.indexOf(option.key) === -1;
		// });
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateOfferRequisitionData(): void {
		if (!this.currentOfferRequisition) {
			return;
		}
		const approvers = this.inRange
			? this.currentOfferRequisition.in_range_final_approvers
			: this.currentOfferRequisition.above_range_final_approvers;
		const req = { approvers };
		if (req && req.approvers) {
			this.formGroup.controls.approversLevelsCounter.patchValue(req.approvers.length);
			this.formGroup = this.fb.group({
				approversLevelsCounter: this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
				org_structure: this.fb.control(new FormControl(false)),
				levels: this.fb.array(
					req.approvers.map(() => {
						return new FormGroup({
							approvers: this.inputsGenerator.generateFormControl(this.approvers),
						});
					}),
				),
			});
			this.ref.detectChanges();
			req.approvers.forEach((res: FinalApprovers, index) => {
				this.levelGroup(index).patchValue({
					approvers: res.approvers
						.map(approver => {
							return approver._id;
						})
						.filter(approver => approver),
				});
			});

			this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
			this.formGroup.get('org_structure')?.patchValue(this.type === OFFER_REQUISITION_TYPE.ORGANIZATION);
		}
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				approvers: this.inputsGenerator.generateFormControl(this.approvers),
			}),
		);

		this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.controls[this.levels.length - 1].reset();
		this.updateSelectedUsers();
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		this.formGroup.value.levels.forEach((level: any, index: number) => {
			level.order = index + 1;
		});
		this.formSubmitted.emit(this.formGroup.value);
	}

	setApprvoers(): void {
		this.approvers.options = this.users.map((user: User, index: number) => {
			return {
				id: index,
				key: user._id,
				value: this.fullName.transform(user),
			};
		});
		const currentOptions: any[] = [];
		const approvers = this.inRange
			? this.currentOfferRequisition?.in_range_final_approvers
			: this.currentOfferRequisition?.above_range_final_approvers;
		approvers?.forEach((finalApprover: FinalApprovers) => {
			finalApprover.approvers.forEach((approver: User, index: number) => {
				currentOptions?.unshift({
					id: (this.approvers?.options?.length || -1) + index,
					key: approver._id,
					value: approver.full_name || '',
				});
			});
		});
		if (this.approvers?.config?.currentOption) {
			this.approvers.config.currentOption = currentOptions;
		}
	}

	loadUsers(searchQuery: any = ''): void {
		this.usersService
			.getUsersList({ ...(searchQuery?.data?.term && { name: searchQuery.data.term }) })
			.subscribe((users: any) => {
				this.users = users.docs;
				this.setApprvoers();
				this.updateSelectedUsers();
			});
	}
}
