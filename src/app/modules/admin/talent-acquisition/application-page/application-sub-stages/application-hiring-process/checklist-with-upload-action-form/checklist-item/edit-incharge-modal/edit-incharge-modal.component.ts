import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CheckListItem, InchargeLevels } from '@shared/models/stages.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { IN_CHARGE } from '@shared/constants/users';
import { TranslateService } from '@ngx-translate/core';
import { UsersService } from '@modules/admin/users/services/users.service';
import { FIXED_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-edit-incharge-modal',
	templateUrl: './edit-incharge-modal.component.html',
	styleUrls: ['./edit-incharge-modal.component.scss'],
})
export class EditInchargeModalComponent implements OnInit {
	@Input() checklistItem!: CheckListItem;
	@Input() isLoading = false;
	@Output() formSubmitted = new EventEmitter<InchargeLevels[]>();
	formGroup: FormGroup = new FormGroup({});
	officerOptions: Option[] = [];
	counterInput!: Counter;
	modalSchema!: ModalWrapper;
	inchargeLevels: InchargeLevels[] = [];
	inchargeDropdown!: DynamicInput;
	inchargeOfficersDropdown!: DynamicInput;
	officersOptions: Option[] = [];
	inChargesOptions: Option[] = [];
	inchargeDropdownInputs: DynamicInput[] = [];
	inchargeOfficerInputs: (DynamicInput | undefined)[] = [];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translateService: TranslateService,
		private usersService: UsersService,
	) {}

	ngOnInit(): void {
		this.initializeModalSchema();
		this.createInchargesListFormArray();
		this.initializeCounterInput();
		this.initializeInchargeDropdown();
		this.loadInchargeOfficers();
	}

	get inchargesListFormArray(): FormArray {
		return this.formGroup.get('inchargesList') as FormArray;
	}

	get lastInchargeOfficerLevel(): string[] {
		const inchargeLevels = this.checklistItem.incharge_levels;
		return inchargeLevels?.[inchargeLevels.length - 1].incharge_officers;
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'talent_acquisition.define_incharges',
			scrollable: false,
		};
	}

	initializeInchargeOfficersDropdown(): void {
		this.inChargesOptions = Object.values(IN_CHARGE).map(inCharge => {
			return { _id: inCharge, option: this.translateService.instant(`settings.roles.${inCharge}`) };
		});

		this.inchargeOfficersDropdown = {
			key: 'incharge_officers',
			label: 'talent_acquisition.incharge_officers',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.inChargesOptions,
			validations: { exists: true },
			config: {
				multiple: true,
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeInchargeDropdown(): void {
		const options = Object.values(IN_CHARGE).map(inCharge => {
			return { _id: inCharge, option: this.translateService.instant(`settings.roles.${inCharge}`) };
		});

		this.inchargeDropdown = {
			key: 'incharge',
			label: 'talent_acquisition.incharge',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options,
			validations: { exists: true },
			config: { multiple: true, removeControllerOnDestroy: true },
		};
	}

	loadInchargeOfficers(): void {
		this.usersService.getUsersList({ role_key: FIXED_ROLES.officer.key, limit: 1000 }).subscribe(res => {
			this.officersOptions = this.usersService.mapUsersToOptions(res?.docs || []);
			this.initializeInchargeOfficersDropdown();
			this.patchValues();
		});
	}

	initializeCounterInput() {
		this.counterInput = new Counter({
			key: `inchargeCounter`,
			value: this.inchargesListFormArray.length,
			label: 'settings.stages_builder.number_of_incharge',
			validation: {
				required: true,
			},
			config: {
				isDisabled: false,
			},
		});

		this.formGroup.addControl('inchargeCounter', this.inputsGenerator.generateFormControl(this.counterInput));
	}

	patchValues(): void {
		if (this.checklistItem.two_way_upload) {
		} else {
			this.inchargesListFormArray.patchValue(this.checklistItem.incharge_levels);
		}
		this.filterOutInchargeOptions();
	}

	filterOutInchargeOptions(): void {
		// eslint-disable-next-line @typescript-eslint/prefer-for-of
		for (let i = 0; i < this.inchargesListFormArray.length; i++) {
			const formArray = this.inchargesListFormArray?.controls;
			const currentInchargeValues: string[] = formArray?.[i]?.get('incharge')?.value || [];
			const currentInchargeOfficersValues: string[] = formArray?.[i]?.get('incharge_officers')?.value || [];

			//For filtering Incharge Dropdown
			const previousIncharge: string[] = formArray?.[i - 1]?.get('incharge')?.value || [];
			const nextIncharge: string[] = formArray?.[i + 1]?.get('incharge')?.value || [];
			let valuesToFilterWithoutOfficer = previousIncharge
				.concat(nextIncharge)
				.filter(value => value !== IN_CHARGE.OFFICER);
			if (i === this.inchargesListFormArray.length - 1) {
				valuesToFilterWithoutOfficer = valuesToFilterWithoutOfficer.concat(
					this.checklistItem.can_confirm?.[0].approvers,
				);
			}
			//fill out incharge Options with values
			this.inchargeDropdownInputs[i] = {
				...this.inchargeDropdown,
				config: { ...this.inchargeDropdown.config, labelTranslationVariables: { index: i + 1 } },
				answer: currentInchargeValues,
				options: this.inChargesOptions.filter(option => !valuesToFilterWithoutOfficer.includes(option._id)),
			};

			//For filtering Incharge Officers Dropdown
			const hasOfficer = currentInchargeValues.includes(IN_CHARGE.OFFICER);
			if (!hasOfficer) {
				this.inchargeOfficerInputs[i] = undefined;
				continue;
			}
			const previousInchargeOfficers: string[] = formArray?.[i - 1]?.get('incharge_officers')?.value || [];
			const nextInchargeOfficers: string[] = formArray?.[i + 1]?.get('incharge_officers')?.value || [];
			let officervaluesToFilter = previousInchargeOfficers.concat(nextInchargeOfficers);
			if (i === this.inchargesListFormArray.length - 1) {
				officervaluesToFilter = officervaluesToFilter.concat(
					this.checklistItem.can_confirm?.[0]?.officer_approvers as any,
				);
			}

			//fill out incharge officers Options with values
			this.inchargeOfficerInputs[i] = {
				...this.inchargeOfficersDropdown,
				answer: currentInchargeOfficersValues,
				config: { ...this.inchargeOfficersDropdown.config, labelTranslationVariables: { index: i + 1 } },
				options: this.officersOptions.filter(option => !officervaluesToFilter.includes(option._id)),
			};
		}
	}

	addLevel(): void {
		this.inchargesListFormArray.push(new FormGroup({}));
		this.filterOutInchargeOptions();
	}

	removeLastLevel(): void {
		this.inchargesListFormArray.removeAt(this.inchargesListFormArray.length - 1);
	}

	geApproversListFormGroup({ approverIndex }: { approverIndex: number }): FormGroup {
		return this.inchargesListFormArray.at(approverIndex) as FormGroup;
	}

	trackByIndex(index: number, _control: AbstractControl): number {
		return index;
	}

	createInchargesListFormArray() {
		this.formGroup.addControl(
			'inchargesList',
			new FormArray(
				(this.checklistItem.incharge_levels || []).map(
					({ incharge_officers }) =>
						new FormGroup({
							incharge: new FormControl('', Validators.required),
							incharge_officers: new FormControl(
								'',
								incharge_officers.length ? Validators.required : undefined,
							),
						}),
				),
			),
		);
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		console.log(this.formGroup);
		if (!this.formGroup.valid) {
			return;
		}

		this.formSubmitted.emit(this.inchargesListFormArray.value);
	}
}
