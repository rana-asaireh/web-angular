import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { AbstractControl, FormArray, FormGroup, Validators } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CheckListItem, InchargeLevels } from '@shared/models/stages.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import {
	BAYANATI_GRADE,
	COMPOSITE,
	INPUT_BUILDER_TYPES,
	REFERENCE_CHECK,
	VISA_MANAGEMENT,
} from '@shared/constants/inputs';
import { UsersService } from '@modules/admin/users/services/users.service';
import { FIXED_ROLES } from '@shared/constants/roles';
import { ChecklistItemService } from '../checklist-item.service';

@Component({
	selector: 'hyr-edit-incharge-modal',
	templateUrl: './edit-incharge-modal.component.html',
	styleUrls: ['./edit-incharge-modal.component.scss'],
})
export class EditInchargeModalComponent implements OnInit {
	@Input() checklistItem!: CheckListItem;
	@Input() isLoading = false;
	@Input() isTwoWayUpload = false;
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
		private usersService: UsersService,
		private checklistItemService: ChecklistItemService,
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
		this.inchargeOfficersDropdown = {
			key: 'incharge_officers',
			label: 'talent_acquisition.incharge_officers',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.officersOptions,
			validations: { exists: true },
			config: {
				multiple: true,
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeInchargeDropdown(): void {
		this.inChargesOptions = this.checklistItemService.getRolesOptions();
		this.inchargeDropdown = {
			key: 'incharge',
			label: 'talent_acquisition.incharge',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.inChargesOptions,
			validations: { exists: true },
			config: { multiple: true, removeControllerOnDestroy: true },
		};
	}

	loadInchargeOfficers(): void {
		this.usersService.getUsersList({ role_key: FIXED_ROLES.officer.key, limit: 1000 }).subscribe(res => {
			this.officersOptions = this.usersService.mapUsersToOptions(res?.docs || []);
			this.initializeInchargeOfficersDropdown();
			this.filterOutInchargeOptions();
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
				min: 1,
				isDisabled: true,
			},
		});

		this.formGroup.addControl('inchargeCounter', this.inputsGenerator.generateFormControl(this.counterInput));
	}

	filterOutInchargeOptions(): void {
		const { inchargeDropdownInputs, inchargeOfficerInputs } = this.checklistItemService.filterOutInchargeOptions({
			formArray: this.inchargesListFormArray,
			isTwoWayUpload: this.isTwoWayUpload,
			canConfirm: this.checklistItem.can_confirm,
			inChargesOptions: this.inChargesOptions,
			officersOptions: this.officersOptions,
			inchargeDropdown: this.inchargeDropdown,
			inchargeOfficersDropdown: this.inchargeOfficersDropdown,
		});
		this.inchargeDropdownInputs = inchargeDropdownInputs;
		this.inchargeOfficerInputs = inchargeOfficerInputs;
	}

	addLevel(): void {
		this.inchargesListFormArray.push(new FormGroup({}));
		this.filterOutInchargeOptions();
	}

	removeLastLevel(): void {
		this.inchargesListFormArray.removeAt(this.inchargesListFormArray.length - 1);
	}

	trackByIndex(index: number, _control: AbstractControl): number {
		return index;
	}

	createInchargesListFormArray() {
		const formArray = this.checklistItemService.createInchargesListFormArray({
			checklistItem: this.checklistItem,
			twoWayUpload: this.checklistItem.two_way_upload,
		});

		formArray.controls.forEach((group: AbstractControl) => {
			const officersControl = group.get('incharge_officers');
			if (officersControl) {
				officersControl.setValidators(Validators.required);
			}
		});

		this.formGroup.addControl('inchargesList', formArray);
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.formSubmitted.emit(this.inchargesListFormArray.value);
	}

	get canEditInchargeLevels(): boolean {
		const { two_way_upload, document, input_definition } = this.checklistItem || {};
		return (
			!two_way_upload &&
			!document &&
			![REFERENCE_CHECK, BAYANATI_GRADE, VISA_MANAGEMENT, COMPOSITE].includes(input_definition?.type || '')
		);
	}
}
