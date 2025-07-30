import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Hospital } from '@shared/models/hospital.model';
import { Language } from '@shared/models/language';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { isNotNullable } from '@shared/utilities/object';
import { UsersService } from '@modules/admin/users/services/users.service';
@Component({
	selector: 'hyr-submit-hospital-modal',
	templateUrl: './submit-hospital-modal.component.html',
	styleUrls: ['./submit-hospital-modal.component.scss'],
})
export class SubmitHospitalModalComponent implements OnInit {
	@Input() hospital!: Hospital;
	@Input() availableLanguages: Language[] = [];
	namesList!: FormArray;
	placeToSearchFor = '/';
	translations = {};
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
	ccStakeholders: DynamicInput = {
		key: 'cc_stakeholders',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'settings.stages_builder.cc_stakeholders',
		config: {
			multiple: true,
			addTag: this.userService.validateEmail,
			customTagHint: 'settings.stages_builder.press_enter_to_add_email',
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
		label: 'settings.dropdown_values.locations.show_the_address_on_the_map',
		value: false,
		config: {
			hideTopLabel: true,
		},
	};
	coordinatorName: DynamicInput = {
		key: 'coordinator_name',
		label: 'settings.dropdown_values.coordinator_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	coordinatorPhoneNumber: DynamicInput = {
		key: 'coordinator_phone_number',
		label: 'settings.dropdown_values.coordinator_phone_number',
		type: INPUT_BUILDER_TYPES.PHONE,
	};
	modalSchema: ModalWrapper = {};

	constructor(
		public modal: NgbActiveModal,
		private fb: FormBuilder,
		private translateService: TranslateService,
		private userService: UsersService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.initializeModalSchema();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: this.hospital
				? 'settings.dropdown_values.update'
				: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
						dropdown_value: this.translateService.instant('settings.dropdown_values.hospital'),
				  }),
			withPadding: false,
			scrollable: false,
		};
	}

	initializeForm(): void {
		this.formGroup.addControl(
			'translations',
			this.fb.array(
				this.availableLanguages.map((language: Language) => {
					return new FormGroup({
						[language.abbreviation]: new FormGroup({
							name: new FormControl(
								this.hospital === undefined
									? ''
									: this.hospital?.translations?.[language.abbreviation]?.job_post,
								Validators.required,
							),
						}),
					});
				}),
			),
		);
		this.namesList = this.formGroup.get('translations') as FormArray;
		if (this.hospital) {
			const {
				email,
				address,
				coordinator_name = '',
				coordinator_phone_number = '',
				show_on_map,
				cc_stakeholders = [],
			} = this.hospital;
			this.email.answer = [email];
			this.address.answer = [address];
			this.coordinatorName.answer = [coordinator_name];
			this.coordinatorPhoneNumber.answer = [coordinator_phone_number];
			this.showOnMap.value = show_on_map;
			this.placeToSearchFor = address;
			this.ccStakeholders.answer = cc_stakeholders;
		}
	}

	nameGroup(index: number): FormGroup {
		const translationFormGroup: FormGroup = this.namesList.controls[index] as FormGroup;
		return translationFormGroup.controls[this.availableLanguages[index].abbreviation] as FormGroup;
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.availableLanguages?.forEach((lang: Language, index) => {
				this.translations[lang.abbreviation] = {
					[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: this.formGroup?.value?.translations?.[index]?.[
						lang.abbreviation
					]?.name,
					[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: this.formGroup?.value?.translations?.[index]?.[
						lang.abbreviation
					]?.name,
				};
			});
			let payload: any = {};
			if (!this.hospital) {
				const {
					translations,
					showOnMap,
					coordinator_name,
					coordinator_phone_number,
					cc_stakeholders,
				} = this.formGroup?.value;
				payload = {
					name: translations?.[1]?.EN?.name || translations?.name,
					...this.formGroup.value,
					translations: this.translations,
					show_on_map: showOnMap || false,
					coordinator_name,
					coordinator_phone_number,
					cc_stakeholders,
				};
			} else if (this.hospital) {
				payload = {
					...this.hospital,
					name:
						this.formGroup?.value?.translations?.[1]?.EN?.name || this.formGroup?.value?.translations.name,
					...this.formGroup.value,
					translations: this.translations,
					show_on_map: this.formGroup?.value?.showOnMap || false,
				};
			}
			if (!isNotNullable(payload.address)) {
				delete payload.address;
			}
			delete payload.showOnMap;
			this.modal.close(payload);
		}
	}

	getDynamicNameInput(nameIndex: number): InputBase<string> {
		return new TextBox({
			key: 'name',
			label: this.availableLanguages[nameIndex].abbreviation,
			validation: { required: true },
		});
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
