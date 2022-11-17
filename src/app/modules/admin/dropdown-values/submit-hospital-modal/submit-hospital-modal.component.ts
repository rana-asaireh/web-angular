import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Language } from '@shared/models/language';
import { isNotNullable } from '@shared/utilities/object';
@Component({
	selector: 'hyr-submit-hospital-modal',
	templateUrl: './submit-hospital-modal.component.html',
	styleUrls: ['./submit-hospital-modal.component.scss'],
})
export class SubmitHospitalModalComponent implements OnInit {
	@Input() inputs: {
		inputName: string;
		inputValue: string;
		fields?: any;
	}[] = [];
	@Input() editMode = false;
	@Input() hospital: any;
	@Input() availableLanguages: Language[] = [];
	formGroup = new FormGroup({});
	email: DynamicInput = {
		key: 'email',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.dropdown_values.email',
		validations: {
			exists: true,
			isEmail: true,
		},
	};
	address: DynamicInput = {
		key: 'address',
		value: '',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.dropdown_values.locations.address',
	};
	showOnMap: DynamicInput = {
		key: 'showOnMap',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.dropdown_values.locations.show_on_map',
		value: false,
		config: {
			hideTopLabel: true,
		},
	};
	translationInputs: InputBase[] = [];
	translationInputSchema: InputBase<string> = new TextBox({
		key: '',
		type: 'text',
		label: '',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	placeToSearchFor = '/';
	translations = {};
	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}
	ngOnInit() {
		this.initializeForm();
	}
	initializeForm() {
		this.inputs.forEach(input => {
			this.translationInputs = input.fields.map((field: any) => {
				return {
					...this.translationInputSchema,
					key: field.inputName,
					label: field.inputName,
					value: field.inputValue,
				};
			});
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup(this.translationInputs);
		if (this.editMode) {
			this.email.answer = [this.hospital?.item.email];
			this.address.answer = [this.hospital?.item.address];
		}
	}
	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.availableLanguages?.forEach((lang: Language) => {
				this.translations[lang.abbreviation] = {
					[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: this.formGroup.value[lang.abbreviation],
					[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: this.formGroup.value[lang.abbreviation],
				};
			});
			let payload: any = {};
			if (!this.editMode) {
				payload = {
					translations: this.translations,
					name: this.formGroup?.value?.EN || this.formGroup?.value?.name,
					...this.formGroup.value,
				};
			} else if (this.editMode) {
				payload = {
					...this.hospital.item,
					translations: this.translations,
					name: this.formGroup?.value?.EN || this.formGroup?.value?.name,
					...this.formGroup.value,
				};
			}
			if (!isNotNullable(payload.address)) {
				delete payload.address;
			}
			this.modal.close(payload);
		}
	}
	searchForAddress(address: string): void {
		if (address) {
			this.placeToSearchFor = address;
		}
	}
	showOnMapUpdated(): void {
		this.searchForAddress(this.formGroup?.value?.address);
	}
}
