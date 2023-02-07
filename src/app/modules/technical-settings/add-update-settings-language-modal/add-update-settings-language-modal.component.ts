import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { DictionaryLanguagesService } from '../system-languages/dictionary-languages.service';

@Component({
	selector: 'hyr-add-update-settings-language-modal',
	templateUrl: './add-update-settings-language-modal.component.html',
	styleUrls: ['./add-update-settings-language-modal.component.scss'],
})
export class AddUpdateSettingsLanguageModalComponent implements OnInit {
	@Input() header = '';
	@Input() language!: SystemLanguage;
	@Output() settingsLanguageUpdated = new EventEmitter<any>();
	formGroup = new FormGroup({});
	IS_DEFAULT = 'is_default';

	langauageName: DynamicInput = {
		key: 'name',
		label: 'technical_settings.language_name',
		placeholder: 'technical_settings.language_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		answer: [],
	};
	langauageAbbreviation: DynamicInput = {
		key: 'abbreviation',
		label: 'technical_settings.language_abbreviation',
		placeholder: 'technical_settings.language_abbreviation',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		answer: [],
		options: [],
	};
	langauageDirection: DynamicInput = {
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
		validations: {},
		options: [
			{
				_id: '1',
				option: 'is_default',
				label: 'technical_settings.is_default_language',
			},
		],
		answer: [],
	};

	constructor(public activeModal: NgbActiveModal, private disctionaryLanguagesService: DictionaryLanguagesService) {}

	ngOnInit(): void {
		if (this.language) {
			this.setInitialValues();
		}
		this.getDictionaryLanguagesAbbreviationsList();
	}

	getDictionaryLanguagesAbbreviationsList(term?: string): void {
		const api = apiPaths.dictionaryLanguages.dictionaryLanguagesAbbreviationsList;
		this.disctionaryLanguagesService
			.getDictionaryLanguagesAbbreviations(term ? api + '?name=' + term : api)
			.subscribe(data => {
				this.langauageAbbreviation = {
					...this.langauageAbbreviation,
					options: data?.docs?.map(abbreviation => {
						return {
							_id: abbreviation.code,
							option: abbreviation.code + ' - ' + abbreviation.language,
						};
					}),
				};
			});
	}

	setInitialValues(): void {
		const initialLanguageValues = {
			name: this.language?.name,
			right_to_left: this.language?.right_to_left + '',
			abbreviation: this.language?.abbreviation,
			is_default: this.language?.is_default + '',
		};
		this.formGroup.patchValue(initialLanguageValues);
		this.langauageName.answer = [this.language?.name];
		this.langauageAbbreviation.answer = [this.language?.abbreviation];
		this.langauageDirection.answer = [this.language?.right_to_left + ''];
		if (this.language?.is_default) {
			this.isDefaultLanguage.answer = [this.IS_DEFAULT];
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid && this.formGroup.value) {
			this.settingsLanguageUpdated.emit(this.formGroup.value);
			this.activeModal.close(this.formGroup.value);
		}
	}
}
