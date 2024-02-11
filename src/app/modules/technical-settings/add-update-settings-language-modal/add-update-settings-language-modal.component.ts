import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-add-update-settings-language-modal',
	templateUrl: './add-update-settings-language-modal.component.html',
	styleUrls: ['./add-update-settings-language-modal.component.scss'],
})
export class AddUpdateSettingsLanguageModalComponent implements OnInit {
	@Input() header = '';
	@Input() language!: SystemLanguage;
	formGroup = new FormGroup({});
	IS_DEFAULT = 'is_default';
	modalSchema!: ModalWrapper;
	languageName: DynamicInput = {
		key: 'name',
		label: 'technical_settings.language_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		answer: [],
	};
	languageNativeName: DynamicInput = {
		key: 'native_name',
		label: 'technical_settings.language_native_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		answer: [],
	};
	languageAbbreviation: DynamicInput = {
		key: 'abbreviation',
		label: 'technical_settings.language_abbreviation',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		answer: [],
	};
	languageDirection: DynamicInput = {
		key: 'right_to_left',
		label: 'technical_settings.language_direction',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		options: [
			{
				_id: '1',
				option: 'false',
				label: 'technical_settings.ltr',
			},
			{
				_id: '2',
				option: 'true',
				label: 'technical_settings.rtl',
			},
		],
		answer: [],
	};

	isDefaultLanguage: DynamicInput = {
		key: 'is_default',
		label: 'technical_settings.is_default_language',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true },
		options: [
			{
				_id: '1',
				option: 'is_default',
				label: 'technical_settings.is_default_language',
			},
		],
		answer: [],
	};

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		if (this.language) {
			this.setInitialValues();
		}
		this.modalSchema = {
			submitLabel: this.header,
			title: this.header,
		};
	}

	setInitialValues(): void {
		const initialLanguageValues = {
			name: this.language?.name,
			native_name: this.language?.native_name,
			right_to_left: this.language?.right_to_left + '',
			abbreviation: this.language?.abbreviation,
			is_default: this.language?.is_default + '',
		};
		this.languageAbbreviation.config = { ...this.languageAbbreviation?.config, isReadOnly: true };
		this.formGroup.patchValue(initialLanguageValues);
		this.languageName.answer = [this.language?.name];
		this.languageNativeName.answer = [this.language?.native_name];
		this.languageAbbreviation.answer = [this.language?.abbreviation];
		this.languageDirection.answer = [this.language?.right_to_left + ''];
		if (this.language?.is_default) {
			this.isDefaultLanguage.answer = [this.IS_DEFAULT];
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid && this.formGroup.value) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
