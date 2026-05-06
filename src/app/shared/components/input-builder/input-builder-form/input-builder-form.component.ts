import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase, Option } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { DynamicInput, SelectedDate } from '@shared/models/dynamic-input.model';
import { TranslateService } from '@ngx-translate/core';
import { convertCamelToSnake } from '@shared/utilities/string';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_INPUTS,
	DYNAMIC_DOCUMENT,
	EMPLOYEE_EMAIL,
	EXTENDED_INPUT_BUILDER_TYPES,
	FORM_INPUT_BUILDER_TYPES,
	FILE_TYPES,
	INPUT_BUILDER_TYPES,
	MAX_FLOAT_LENGTH,
	REFERENCE_CHECK,
	TEXT_INPUT_DEFAULT_MIN_MAX,
} from '@shared/constants/inputs';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JoiningDateModalComponent } from '@modules/admin/stages-builder/joining-date-modal/joining-date-modal.component';
import { IJoiningDatesChanged } from '@shared/models/stages.model';
import { HTTP_URL_PATTERN } from '@shared/constants/regex';

@Component({
	selector: 'hyr-input-builder-form',
	templateUrl: './input-builder-form.component.html',
	styleUrls: ['./input-builder-form.component.scss'],
})
export class InputBuilderFormComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
	@Input() showValidations = false;
	@Input() showFilterConfig = false;
	@Input() showDependency = false;
	@Input() showDisabledFromIntegration = false;
	@Input() showWithComment = true;
	@Input() showHint = false;
	@Input() showWithBar = false;
	@Input() isInputRequired = true;
	@Input() hideMainFields = false; // to prevent edit pre-defined fields
	@Input() availableInputTypes: string[] = Object.values(FORM_INPUT_BUILDER_TYPES);
	@Input() additionalInputOptions: { key: string; value: string }[] = [];
	@Input() inputData: DynamicInput | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fullWidth = false;
	@Input() showLabel = true;
	@Input() showVertical = true;
	@Input() showWithCheckbox = false;
	@Input() defaultCheckboxLabel!: string;
	@Input() disableOnEdit = false;
	@Input() showPrefix = false;
	@Input() showNumberOfCharacters = false;
	@Input() resetOnChangeInputType = true;
	@Input() showReferenceErrorMessageLimits = false;
	@Output() inputTypeChanged = new EventEmitter();
	@Output() joiningDatesChanged = new EventEmitter();
	@Input() showIsSensitiveDataCheckbox = false;
	@Input() showIsJoiningDateCheckBox = false;
	@Input() showUseAsVariableCheckBox = false;
	@Input() showIsJoiningDateTimeCheckBox = false;
	@Input() showAddSignature = false;
	@Input() showConfirmationMessageForSensitiveDataCheckbox = true;
	@Input() excludedDropdownOptions: string[] = [];
	@Input() showTranslatedLabels = false;
	@Input() showVisibilityConfiguration = false;
	@Input() showDropdownDefaultValueInput = false;
	availableInputTypesOption: Option[] = [];
	isSensitiveCheckboxShown = false;
	isJoiningDateCheckBoxShown = false;
	isJoiningDateTimeCheckBoxShown = false;
	isAddSignatureCheckBoxShown = false;
	isSecondaryEmailCheckBoxShown = false;
	selectedDropDownValue: DROPDOWN_VALUES | string | undefined;
	selectedInputTypeValue: string | undefined;
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	textInputMinMax = TEXT_INPUT_DEFAULT_MIN_MAX;
	document = document;
	defaultLanguage = '';
	LANGUAGE = LANGUAGE;
	websiteSettings?: WebsiteSettings;
	REFERENCE_CHECK = REFERENCE_CHECK;
	canShowAcceptCustomValues = false;
	inputTypesAsVariables = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.DATE,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		EMPLOYEE_EMAIL,
	];

	useAsVariable: DynamicInput = {
		key: 'use_as_variable',
		label: 'settings.stages_builder.use_as_variable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};

	inputTypes: InputBase<string> = new Dropdown({
		key: 'inputTypes',
		label: 'input_type',
		placeholder: 'select',
		value: 'text_input',
		options: [],
		validation: {
			required: true,
		},
		config: {
			translationsPrefix: 'settings.form_builder',
			isSearchable: true,
			hideTopLabel: true,
		},
	});
	isSensitiveDataCheckbox: InputBase<boolean> = new Checkbox({
		key: 'is_sensitive_data',
		label: 'settings.form_builder.is_sensitive_data',
		config: {
			hideTopLabel: true,
		},
	});
	isSecondaryEmailCheckbox: DynamicInput | undefined;

	dropdownValues?: InputBase<string>;
	acceptedUploadTypes: InputBase<string> = new Dropdown({
		key: 'accepted_upload_types',
		label: 'settings.form_builder.accepted_types',
		value: '',
		options: Object.keys(FILE_TYPES).map((label: string, index) => {
			return {
				id: index,
				key: FILE_TYPES[label],
				value: this.translateService.instant(`fields_list.${label}`),
			};
		}),
		config: {
			multiple: true,
			isSearchable: true,
			appendToRelativeWrapper: true,
		},
	});
	inputLabel: InputBase<string> = new TextArea({
		key: 'inputLabel',
		label: 'settings.form_builder.label',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
		config: {
			rows: 2,
		},
	});
	inputLabelAr: DynamicInput | undefined;
	inputLabelEn: DynamicInput | undefined;
	inputHintEn?: DynamicInput;
	inputHintAr?: DynamicInput;
	inputHintLink?: DynamicInput;
	withComment = new Checkbox({
		key: 'withComment',
		label: 'settings.form_builder.with_comment',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	withBar: DynamicInput = {
		key: 'withBar',
		label: 'settings.form_builder.with_bar',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	vertical: DynamicInput = {
		key: 'vertical',
		label: 'settings.form_builder.vertical_key',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	multiple: DynamicInput = {
		key: 'multiple',
		label: 'settings.form_builder.multiple',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isSearchable: DynamicInput = {
		key: 'searchable',
		label: 'settings.form_builder.use_as_filter',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isDisabledFromIntegration?: DynamicInput;
	showFilterAs: undefined | DynamicInput;
	inputPlaceHolder: InputBase<string> = new TextBox({
		key: 'inputPlaceHolder',
		label: 'settings.form_builder.placeholder',
		placeholder: 'others.enter_v2',
	});
	isRequired: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isRequired',
		label: 'settings.form_builder.is_required',
		config: { hideTopLabel: true },
	});
	isFloat: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isFloat',
		label: 'settings.form_builder.number',
		config: { hideTopLabel: true },
	});
	isEmail: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isEmail',
		label: 'settings.form_builder.email',
		config: { hideTopLabel: true },
	});
	isUnique: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isUnique',
		label: 'settings.form_builder.is_unique',
		config: { hideTopLabel: true },
	});
	inputLength: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'inputLength',
		label: 'settings.form_builder.length',
		config: { hideTopLabel: true },
	});
	enableNumberOfCharactersLength: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'numberOfCharactersEnabled',
		label: 'settings.form_builder.max_number_of_characters_v2',
		config: { hideTopLabel: true },
	});
	min: InputBase<number> = new TextBox({
		value: TEXT_INPUT_DEFAULT_MIN_MAX.min,
		label: 'others.min',
		key: 'min',
		type: 'number',
		placeholder: 'others.enter_v2',
	});
	max: InputBase<number> = new TextBox({
		value: TEXT_INPUT_DEFAULT_MIN_MAX.max,
		label: 'others.max',
		placeholder: 'others.enter_v2',
		key: 'max',
		type: 'number',
	});
	minDate: DynamicInput = {
		key: 'min_date',
		label: 'settings.form_builder.min_date_is_today',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
		},
	};
	maxDate: DynamicInput = {
		key: 'max_date',
		label: 'settings.form_builder.max_date_is_today',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
		},
	};
	withCheckbox = new Checkbox({
		key: 'withCheckbox',
		label: this.defaultCheckboxLabel || '',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			switchSize: 'sm',
		},
	});
	canAcceptCustomValues: DynamicInput = {
		key: 'can_accept_custom_values',
		label: 'settings.form_builder.accept_custom_values',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
			removeControllerOnDestroy: true,
		},
	};
	minAge: DynamicInput = {
		key: 'minAge',
		label: 'settings.form_builder.minimum_age',
		placeholder: 'others.select',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			removeControllerOnDestroy: true,
		},
		validations: {
			isFloat: true,
			exists: true,
			min: 1,
		},
	};
	pattern: DynamicInput = {
		key: 'pattern',
		label: 'settings.form_builder.pattern',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	numberOfCharacters: DynamicInput = {
		key: 'number_of_characters',
		label: 'settings.form_builder.max_number_of_characters_v2',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
		},
	};
	prefix: DynamicInput = {
		key: 'prefix',
		label: 'settings.form_builder.prefix',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	choice: InputBase | undefined = undefined;
	inputBuilderInputs = INPUT_BUILDER_TYPES;
	isBirthDate: DynamicInput = {
		key: 'is_birth_date',
		label: 'settings.form_builder.is_birth_date',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isVisibleToInternalDatabaseView: DynamicInput = {
		key: 'visible_to_internal_data_hub_view',
		label: 'settings.form_builder.visible_to_internal_data_hub_view',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};

	maximumNumberOfReferences: InputBase<number> = new InputBase({
		label: '',
		key: 'maximum_number_of_references',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
			min: 1,
		},
		value: 1,
	});

	minimumNumberOfReferences: InputBase<number> = new InputBase({
		label: '',
		key: 'minimum_number_of_references',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
			min: 1,
		},
		value: 1,
	});
	defaultValueInput!: DynamicInput;

	defaultValueKeyReference = 0;
	joningDateCheckBox?: DynamicInput;
	joningDateTimeCheckBox?: DynamicInput;
	useAsVariableCheckbox?: DynamicInput;
	addSignature?: DynamicInput;
	selectedJoiningDates?: SelectedDate[];
	selectedJoiningDays?: number[];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translateService: TranslateService,
		public activeModal: NgbActiveModal,
		private modalService: NgbModal,
		private fb: FormBuilder,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		public inputBuilderService: InputBuilderService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.initializeForm();
		this.generateDropdownValuesInput();
		this.checkCanAcceptCustomValues();
		this.min.validation = { max: this.max.value };
		this.max.validation = {
			min: this.min.value,
		};
		if (this.showTranslatedLabels) {
			this.getDictionaryDefaultLanguage();
		}
	}

	checkCanAcceptCustomValues(): void {
		this.canShowAcceptCustomValues = this.inputBuilderService.canAddCustomValues({
			inputKey: this.inputData?.key,
			form: this.formGroup,
		});
	}

	getWebsiteSettings() {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	openCalenderModal(): void {
		const joiningDateModal = this.modalService.open(JoiningDateModalComponent);
		const modalComponentInstance = joiningDateModal.componentInstance;
		modalComponentInstance.allowedJoiningDates = this.selectedJoiningDays;
		modalComponentInstance.selectedJoiningDates = this.selectedJoiningDates;
		modalComponentInstance.isMultiPeriodJoiningDateCalendar = this.websiteSettings?.enable_multi_period_joining_date_calendar;
		modalComponentInstance.formGroup = this.formGroup;
		joiningDateModal.result.then(({ joiningDates }: IJoiningDatesChanged) => {
			this.selectedJoiningDates = joiningDates;
			this.selectedJoiningDays = joiningDates.map(({ day }) => day);
			this.joiningDatesChanged.emit({
				joiningDates: this.selectedJoiningDates,
				joiningDays: this.selectedJoiningDays,
			});
		});
	}

	generateDropdownValuesInput() {
		const value = this.inputData?.dropdown_values_key;
		if (this.websiteSettings?.is_custom_dropdown_enabled) {
			this.inputBuilderService.getCustomDropdownValueOptions().subscribe(customOptions => {
				this.dropdownValues = this.generateDropdownValueInput({
					extraOptions: customOptions,
					value,
					formGroup: this.formGroup,
				});
			});
		} else {
			this.dropdownValues = this.generateDropdownValueInput({ value, formGroup: this.formGroup });
		}
	}

	generateTranslatedLabels(): void {
		this.inputLabelAr = {
			key: 'inputLabelAR',
			label: 'settings.form_builder.label_ar',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'others.enter_v2',
			validations: {
				exists: this.defaultLanguage === LANGUAGE.AR,
			},
		};

		this.inputLabelEn = {
			key: 'inputLabelEN',
			label: 'settings.form_builder.label_en',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'others.enter_v2',
			validations: {
				exists: this.defaultLanguage === LANGUAGE.EN,
			},
		};
	}
	private createHintInput({ answer = '', key, label }: { key: string; label: string; answer: string }): DynamicInput {
		return {
			key,
			label,
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			placeholder: 'others.enter_v2',
			...(answer && {
				answer: [answer],
			}),
			config: {
				rows: 4,
				autoResize: true,
				maxRows: 5,
				removeControllerOnDestroy: true,
			},
		};
	}

	generateHintInputs(): void {
		const { EN = {}, AR = {} } = this.inputData?.config?.hint?.translations ?? {};
		this.inputHintEn = this.createHintInput({
			key: 'inputHintEN',
			label: 'settings.form_builder.hint_en',
			answer: EN.name || '',
		});
		this.inputHintAr = this.createHintInput({
			key: 'inputHintAR',
			label: 'settings.form_builder.hint_ar',
			answer: AR.name || '',
		});
		this.inputHintLink = {
			key: 'inputHintLink',
			label: 'settings.form_builder.hint_link',
			...(this.inputData?.config?.hint?.link && {
				answer: [this.inputData?.config?.hint?.link],
			}),
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'others.enter_v2',
			validations: {
				pattern: HTTP_URL_PATTERN,
			},
			config: {
				removeControllerOnDestroy: true,
			},
		};
	}

	get isJoiningDate(): boolean {
		return this.formGroup?.value?.is_joining_date;
	}

	get isJoiningDateTime(): boolean {
		return this.formGroup?.value?.is_joining_date_time;
	}

	ngAfterViewInit(): void {
		if (this.inputData?.is_sensitive_data && this.showConfirmationMessageForSensitiveDataCheckbox) {
			this.formGroup.get(this.isSensitiveDataCheckbox.key)?.disable();
			this.formGroup.get(this.isSearchable.key)?.disable();
		}
		this.getDictionaryDefaultLanguage();
	}

	getDictionaryDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.defaultLanguage = lang.abbreviation.toLowerCase();
			this.generateTranslatedLabels();
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges?.additionalInputOptions?.currentValue) {
			this.fillAdditionalInputTypes();
		}
	}

	fillAdditionalInputTypes(): void {
		this.inputTypes.options = [...this.availableInputTypesOption];
		this.additionalInputOptions.forEach((additionalOption, index) => {
			this.inputTypes.options?.push({
				id: this.inputTypes.options.length + index,
				key: additionalOption.key,
				value: additionalOption.value,
			});
		});
	}

	initDisabledFromIntegrationField(): void {
		this.isDisabledFromIntegration = {
			key: 'is_disabled_from_integration',
			label: 'settings.form_builder.is_disabled_from_integration',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: this.inputData?.config?.is_disabled_from_integration,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		};
	}
	getAvailableInputTypesAsOptions(): Option[] {
		return this.availableInputTypes.map((inputType: string, index: number) => {
			return {
				id: index,
				key: inputType,
				value: inputType,
			};
		});
	}

	initializeJoiningDateCheckBox({ value }: { value: boolean }): void {
		this.joningDateCheckBox = {
			key: 'is_joining_date',
			label: 'settings.form_builder.joining_date',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeJoiningDateTimeCheckBox({ value }: { value: boolean }): void {
		this.joningDateTimeCheckBox = {
			key: 'is_joining_date_time',
			label: 'settings.form_builder.joining_date_time',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeAddSignature({ value }: { value: boolean }): void {
		this.addSignature = {
			key: 'add_signature',
			label: 'settings.stages_builder.add_e_signature',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		};
	}
	initializeSecondaryEmailCheckBox({ value }: { value: boolean }): void {
		this.isSecondaryEmailCheckbox = {
			key: 'is_secondary_email',
			label: 'settings.form_builder.is_secondary_email',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value,
			config: {
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		};
	}
	initializeUseAsVariableCheckBox({ value }: { value: boolean }): void {
		this.useAsVariable = {
			key: 'use_as_variable',
			value,
			label: 'settings.stages_builder.use_as_variable',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
			},
		};
	}
	initializeForm(): void {
		this.choice = new TextArea({
			key: 'choice',
			label: 'settings.form_builder.answer_choice',
			placeholder: 'others.enter_v2',
			validation: {
				required: true,
			},
			config: {
				hideTopLabel: true,
				rows: 1,
				isDisabled: this.inputData?.pre_defined && this.inputData?.validations?.isBoolean,
			},
		});
		if (this.showDisabledFromIntegration) {
			this.initDisabledFromIntegrationField();
		}

		if (this.showHint) {
			this.generateHintInputs();
		}

		this.initializeJoiningDateCheckBox({
			value: !!this.inputData?.is_joining_date,
		});
		this.initializeUseAsVariableCheckBox({
			value: !!this.inputData?.use_as_variable,
		});
		this.initializeJoiningDateTimeCheckBox({
			value: !!this.inputData?.is_joining_date_time,
		});
		this.initializeAddSignature({ value: !!this.inputData?.add_signature });
		this.initializeSecondaryEmailCheckBox({ value: !!this.inputData?.config?.is_secondary_email });

		// show sub/all input types options
		this.availableInputTypesOption = this.getAvailableInputTypesAsOptions();
		this.fillAdditionalInputTypes();

		// in update case init the values
		if (this.inputData) {
			this.isRequired.value = this.inputData.validations?.exists;
			this.isFloat.value = this.inputData.validations?.isFloat;
			this.isEmail.value = this.inputData.validations?.isEmail;
			this.isUnique.value = this.inputData.validations?.isUnique;
			this.inputLength.value = !!this.inputData.validations?.min || !!this.inputData.validations?.max;
			this.min.value = this.inputData.validations?.min || TEXT_INPUT_DEFAULT_MIN_MAX.min;
			this.max.value = this.inputData.validations?.max || TEXT_INPUT_DEFAULT_MIN_MAX.max;
			this.minDate.value = !!this.inputData.validations?.min_date;
			this.maxDate.value = !!this.inputData.validations?.max_date;
			this.inputTypes.value = this.inputData.type || this.availableInputTypes[0];
			this.inputPlaceHolder.value = this.inputData.placeholder;
			if (!this.showTranslatedLabels) {
				this.inputLabel.value = this.inputData.label;
			}

			this.acceptedUploadTypes.value = this.inputData.validations?.isIn;
			this.withBar.value = this.inputData.config?.with_bar;
			this.isSearchable.value = this.inputData?.searchable;
			this.vertical.value = this.inputData.config?.vertical;
			this.multiple.value = this.inputData.multiple;
			this.isSensitiveDataCheckbox.value = this.inputData.is_sensitive_data;
			this.selectedDropDownValue = this.inputData.dropdown_values_key;
			this.canAcceptCustomValues.value = this.inputData?.config?.addTag;
			this.minAge.answer = [this.inputData.validations?.minAge?.toString() || ''];
			this.isBirthDate.value = this.inputData?.config?.is_birth_date;
			this.isVisibleToInternalDatabaseView.value = this.inputData?.visible_to_internal_data_hub_view;
			this.pattern.answer = [this.inputData.validations?.pattern ? this.inputData.validations?.pattern + '' : ''];
			this.prefix.answer = [this.inputData.config?.prefix || ''];
			this.enableNumberOfCharactersLength.value = !!this.inputData.validations?.number_of_characters;
			this.numberOfCharacters.answer = [this.inputData.validations?.number_of_characters + '' || ''];
			this.maximumNumberOfReferences.value = this.inputData.maximum_number_of_references;
			this.minimumNumberOfReferences.value = this.inputData.minimum_number_of_references;
			this.selectedJoiningDates = this.inputData.selected_joining_dates || [];
			this.selectedJoiningDays = this.inputData.allowed_joining_days || [];
		} else {
			this.isRequired.value = this.isInputRequired;
			this.inputTypes.value = this.availableInputTypes[0];
		}

		if (this.showDropdownDefaultValueInput) {
			this.initDefaultDropDownValueInput();
		}

		this.formGroup.addControl('inputTypes', this.inputsGenerator.generateFormControl(this.inputTypes));
		if (!this.showTranslatedLabels && this.showLabel) {
			this.formGroup.addControl('inputLabel', this.inputsGenerator.generateFormControl(this.inputLabel));
		}
		if (this.inputData?.type === REFERENCE_CHECK) {
			this.addReferenceLimitsControlsToFormGroup();
		}
		this.formGroup.addControl('inputPlaceHolder', this.inputsGenerator.generateFormControl(this.inputPlaceHolder));
		this.formGroup.addControl('isRequired', this.inputsGenerator.generateFormControl(this.isRequired));
		this.formGroup.addControl('isFloat', this.inputsGenerator.generateFormControl(this.isFloat));
		this.formGroup.addControl('isEmail', this.inputsGenerator.generateFormControl(this.isEmail));
		this.formGroup.addControl('isUnique', this.inputsGenerator.generateFormControl(this.isUnique));
		this.formGroup.addControl(
			'numberOfCharactersEnabled',
			this.inputsGenerator.generateFormControl(this.enableNumberOfCharactersLength),
		);
		this.formGroup.addControl('inputLength', this.inputsGenerator.generateFormControl(this.inputLength));
		this.formGroup.addControl('min', this.inputsGenerator.generateFormControl(this.min));
		this.formGroup.addControl('max', this.inputsGenerator.generateFormControl(this.max));
		this.formGroup.addControl('withComment', this.inputsGenerator.generateFormControl(this.withComment));
		this.formGroup.addControl('withCheckbox', this.inputsGenerator.generateFormControl(this.withCheckbox));
		this.formGroup.addControl(
			'is_sensitive_data',
			this.inputsGenerator.generateFormControl(this.isSensitiveDataCheckbox),
		);
		this.formGroup.addControl('inputValues', this.fb.array([]));
		this.formGroup.addControl(
			'accepted_upload_types',
			this.inputsGenerator.generateFormControl(this.acceptedUploadTypes),
		);
		// in update case init choices list values
		this.inputData?.options?.forEach((option: any) => {
			if (this.choice) {
				this.choice.value = option.option;
				this.withComment.value = option.with_comment;
				this.withCheckbox.value = option.with_checkbox;
				this.inputValues.push(
					new FormGroup({
						_id: new FormControl(option._id),
						choice: this.inputsGenerator.generateFormControl(this.choice),
						withComment: this.inputsGenerator.generateFormControl(this.withComment),
						withCheckbox: this.inputsGenerator.generateFormControl(this.withCheckbox),
					}),
				);
			}
		});

		if (this.isSearchable.value) {
			this.initShowFilterAsInput(this.inputData);
		}
		if (this.showWithCheckbox && this.defaultCheckboxLabel) {
			this.withCheckbox.label = this.defaultCheckboxLabel;
		}

		if (this.disableOnEdit && this.inputData?._id) {
			this.formGroup.get(this.inputTypes.key)?.disable();
			this.formGroup.get(this.isFloat.key)?.disable();
		}
		this.updateNumberOfCharactersValidation();
		this.checkIfCanShowSensitiveCheckbox();
		this.checkIfCanShowJoiningDateCheckbox();
		this.checkIfCanShowJoiningDateTimeCheckbox();
		this.checkIfCanSecondaryEmailCheckbox();
		this.checkIfCanShowAddSignatureCheckbox();
	}

	initDefaultDropDownValueInput(): void {
		this.defaultValueInput = {
			key: 'default_value',
			label: 'settings.form_builder.default_value',
			placeholder: 'settings.form_builder.default_value',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: this.selectedDropDownValue,
			answer: this.inputData?.default_value ? [this.inputData.default_value] : undefined,
			config: {
				removeControllerOnDestroy: true,
			},
		};
	}

	addReferenceLimitsControlsToFormGroup(): void {
		const referenceLimits = [this.maximumNumberOfReferences, this.minimumNumberOfReferences];
		referenceLimits.forEach(reference => {
			this.formGroup.addControl(reference.key, this.inputsGenerator.generateFormControl(reference));
		});
	}

	removeReferenceLimitsControlsFromFormGroup(): void {
		const referenceLimits = [this.maximumNumberOfReferences, this.minimumNumberOfReferences];
		referenceLimits.forEach(reference => {
			this.formGroup.removeControl(reference.key);
		});
	}

	checkIfCanShowSensitiveCheckbox(): void {
		this.isSensitiveCheckboxShown =
			this.showIsSensitiveDataCheckbox &&
			[
				this.inputBuilderInputs.UPLOAD,
				this.inputBuilderInputs.FREE_TEXT,
				this.inputBuilderInputs.TEXT_INPUT,
				this.inputBuilderInputs.PHONE,
			].includes(this.formGroup.getRawValue().inputTypes);
	}

	checkIfCanShowJoiningDateCheckbox(): void {
		this.isJoiningDateCheckBoxShown =
			this.showIsJoiningDateCheckBox && this.inputBuilderInputs.DATE === this.formGroup.getRawValue().inputTypes;
	}

	checkIfCanShowJoiningDateTimeCheckbox(): void {
		this.isJoiningDateTimeCheckBoxShown =
			this.showIsJoiningDateTimeCheckBox &&
			this.inputBuilderInputs.DATE === this.formGroup.getRawValue().inputTypes;
	}

	checkIfCanShowAddSignatureCheckbox(): void {
		this.isAddSignatureCheckBoxShown =
			this.showAddSignature && this.formGroup.getRawValue().inputTypes === DYNAMIC_DOCUMENT;
	}

	checkIfCanSecondaryEmailCheckbox(): void {
		this.isSecondaryEmailCheckBoxShown = EMPLOYEE_EMAIL === this.formGroup.getRawValue().inputTypes;
	}

	removeAllControls(): void {
		[
			'inputTypes',
			...(this.showTranslatedLabels ? ['inputLabelAR', 'inputLabelEN'] : ['inputLabel']),
			'inputPlaceHolder',
			'isRequired',
			'isNumber',
			'inputLength',
			'maxLength',
			'withComment',
			'inputValues',
			'dropdownValues',
			'is_sensitive_data',
			'is_joining_date',
			'is_joining_date_time',
			'add_signature',
		].forEach(control => this.formGroup.removeControl(control));
	}

	resetInputValidations(): void {
		this.formGroup.patchValue({ isRequired: true });
		this.formGroup.patchValue({ isFloat: false });
		this.formGroup.patchValue({ isEmail: false });
		this.formGroup.patchValue({ isUnique: false });
		this.formGroup.patchValue({ inputLength: false });
		this.formGroup.patchValue({ min_date: false });
		this.formGroup.patchValue({ max_date: false });
		this.formGroup.patchValue({ is_birth_date: false });
		this.formGroup.patchValue({ minAge: false });
		this.formGroup.patchValue({ multiple: false });
		this.formGroup.patchValue({ vertical: false });
		this.formGroup.get('numberOfCharactersEnabled')?.patchValue(false);
		this.formGroup.get('number_of_characters')?.reset();
		this.resetInputLength();
	}

	EmailUpdated(): void {
		this.formGroup.patchValue({ isUnique: false });
	}
	// list of answer options
	get inputValues(): FormArray {
		return this.formGroup.get('inputValues') as FormArray;
	}

	inputValuesGroup(index: number): FormGroup {
		return this.inputValues.controls[index] as FormGroup;
	}

	multipleToggleUpdated(): void {
		// reset Dependencies
		if (this.formGroup.value.multiple) {
			const dependencyArray: FormArray = this.formGroup.get('dependency') as FormArray;
			dependencyArray?.clear();
		}
	}

	isSearchableToggleUpdated(): void {
		if (this.formGroup.value.searchable) {
			this.initShowFilterAsInput();
			this.formGroup.controls?.is_sensitive_data?.patchValue(false);
		}
	}

	isSensitiveDataUpdated(): void {
		if (this.formGroup.value.is_sensitive_data) {
			const onSwitchSensitiveDataToTrue = () => {
				this.formGroup.controls?.searchable?.patchValue(false);
				this.formGroup.controls?.show_filter_as?.patchValue(undefined);
			};
			if (this.showConfirmationMessageForSensitiveDataCheckbox) {
				const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
				modalReference.componentInstance.confirmationType = 'submit';
				modalReference.componentInstance.body = this.translateService.instant(
					'settings.form_builder.confirmation_body_for_sensitive_data',
				);
				modalReference.result
					?.then(() => {
						onSwitchSensitiveDataToTrue();
					})
					.catch(() => {
						this.formGroup.controls?.is_sensitive_data?.patchValue(false);
					});
			} else {
				onSwitchSensitiveDataToTrue();
			}
		}
	}

	isFloatUpdated(): void {
		this.updateNumberOfCharactersValidation();
		this.initShowFilterAsInput();
		this.formGroup.get('prefix')?.patchValue(undefined);
	}

	updateNumberOfCharactersValidation(): void {
		if (this.numberOfCharacters.validations) {
			if (this.formGroup.get('isFloat')?.value) {
				this.numberOfCharacters.validations.max = MAX_FLOAT_LENGTH;
				const numberOfCharactersFormControl = this.formGroup.get('number_of_characters');
				if (numberOfCharactersFormControl?.value > MAX_FLOAT_LENGTH) {
					numberOfCharactersFormControl?.patchValue(undefined);
				}
			} else {
				this.numberOfCharacters.validations.max = undefined;
			}
		}
		this.numberOfCharacters = { ...this.numberOfCharacters };
	}

	insertAnswer(): void {
		if (this.choice) {
			this.choice.value = '';
			this.withCheckbox.value = false;
			this.inputValues.push(
				new FormGroup({
					choice: this.inputsGenerator.generateFormControl(this.choice),
					withComment: this.inputsGenerator.generateFormControl(this.withComment),
					withCheckbox: this.inputsGenerator.generateFormControl(this.withCheckbox),
				}),
			);
		}
	}

	removeInputValue(index: number): void {
		this.inputValues.removeAt(index);
	}

	resetInputLength(): void {
		this.min.value = TEXT_INPUT_DEFAULT_MIN_MAX.min;
		this.max.value = TEXT_INPUT_DEFAULT_MIN_MAX.max;
		this.formGroup.get('min')?.patchValue(TEXT_INPUT_DEFAULT_MIN_MAX.min);
		this.formGroup.get('max')?.patchValue(TEXT_INPUT_DEFAULT_MIN_MAX.max);
	}

	numberOfCharactersLengthUpdated($event: { control: FormControl }): void {
		if ($event.control.value) {
			this.resetInputLength();
			this.formGroup.get('inputLength')?.patchValue(false);
		} else {
			this.formGroup.get('number_of_characters')?.patchValue(undefined);
		}
	}

	inputLengthUpdated($event: any): void {
		if ($event.control.value) {
			this.resetInputLength();
			this.formGroup.get('numberOfCharactersEnabled')?.patchValue(false);
			this.formGroup.get('number_of_characters')?.reset();
		}
	}

	lengthSliderRangeChanged($event: any): void {
		this.formGroup.get('min')?.patchValue($event.from);
		this.formGroup.get('max')?.patchValue($event.to);
		this.min.value = $event.from;
		this.max.value = $event.to;
		this.max.validation = {
			min: this.min.value,
		};
		this.min.validation = { max: this.max.value };
	}

	inputTypesChanged($event: { id: string }): void {
		const {
			DROPDOWN_LIST,
			DROPDOWN_VALUES: DROPDOWN_VALUES_KEY,
			DATE,
			MULTIPLE_CHOICES,
			SINGLE_CHOICES,
		} = INPUT_BUILDER_TYPES;
		this.selectedInputTypeValue = $event.id;
		if (this.resetOnChangeInputType) {
			this.formGroup.reset({ inputTypes: this.selectedInputTypeValue });
		}
		if ($event.id === DROPDOWN_VALUES_KEY && this.dropdownValues) {
			this.formGroup.addControl('dropdownValues', this.inputsGenerator.generateFormControl(this.dropdownValues));
		} else if (this.formGroup.contains('dropdownValues')) {
			this.formGroup.removeControl('dropdownValues');
		}
		if ($event.id === REFERENCE_CHECK) {
			this.maximumNumberOfReferences.value = 1;
			this.minimumNumberOfReferences.value = 1;
			this.addReferenceLimitsControlsToFormGroup();
		} else {
			this.removeReferenceLimitsControlsFromFormGroup();
		}

		this.initShowFilterAsInput();
		if (![SINGLE_CHOICES, MULTIPLE_CHOICES, DROPDOWN_LIST].includes($event.id)) {
			this.inputValues.clear();
		} else if (!this.inputValues?.length) {
			this.insertAnswer();
		}
		if ($event.id !== DATE) {
			if (this.joningDateCheckBox) {
				this.joningDateCheckBox.value = false;
			}
			if (this.joningDateTimeCheckBox) {
				this.joningDateTimeCheckBox.value = false;
			}
		}
		this.resetInputValidations();
		this.checkIfCanShowSensitiveCheckbox();
		this.checkIfCanShowJoiningDateCheckbox();
		this.checkIfCanShowJoiningDateTimeCheckbox();
		this.checkIfCanSecondaryEmailCheckbox();
		this.checkIfCanShowAddSignatureCheckbox();
		this.inputTypeChanged.emit($event);
	}

	dropDownValueChanged($event: any): void {
		this.selectedDropDownValue = $event.id;
		if (this.showDropdownDefaultValueInput) {
			this.assignDefaultValueDropdownValuesKey();
		}
		this.checkCanAcceptCustomValues();
	}

	assignDefaultValueDropdownValuesKey(): void {
		this.defaultValueInput = {
			...this.defaultValueInput,
			dropdown_values_key: this.selectedDropDownValue,
		};
		this.defaultValueKeyReference = Math.random();
	}

	initShowFilterAsInput(inputData?: DynamicInput | undefined): void {
		this.showFilterAs = {
			key: 'show_filter_as',
			label: 'settings.form_builder.show_filter_as',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			value: false,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
			},
			answer: inputData?.config?.show_filter_as
				? [inputData?.config?.show_filter_as]
				: this.formGroup.getRawValue().inputTypes
				? [
						this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
							? INPUT_BUILDER_TYPES.DROPDOWN_LIST
							: this.formGroup.getRawValue().inputTypes,
				  ]
				: [],
			options: [
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
				this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES ||
				this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST
					? [
							{
								_id: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								label: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.MULTIPLE_CHOICES}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.SINGLE_CHOICES
					? [
							{
								_id: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								label: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.SINGLE_CHOICES}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
				this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
					? [
							{
								_id: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.DROPDOWN_LIST}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.TEXT_INPUT
					? [
							{
								_id: INPUT_BUILDER_TYPES.TEXT_INPUT,
								label: INPUT_BUILDER_TYPES.TEXT_INPUT,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.TEXT_INPUT}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DATE
					? [
							{
								_id: INPUT_BUILDER_TYPES.DATE,
								label: INPUT_BUILDER_TYPES.DATE,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.DATE}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.DATE
					? [
							{
								_id: EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE,
								label: EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE,
								option: this.translateService.instant(
									`settings.form_builder.${EXTENDED_INPUT_BUILDER_TYPES.DATE_RANGE}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.PHONE
					? [
							{
								_id: INPUT_BUILDER_TYPES.PHONE,
								label: INPUT_BUILDER_TYPES.PHONE,
								option: this.translateService.instant(
									`settings.form_builder.${INPUT_BUILDER_TYPES.PHONE}`,
								),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue().inputTypes === INPUT_BUILDER_TYPES.TEXT_INPUT &&
				this.formGroup.value.isFloat
					? [
							{
								_id: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
								label: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
								option: this.translateService.instant(
									`settings.form_builder.${EXTENDED_INPUT_BUILDER_TYPES.SLIDER}`,
								),
							},
					  ]
					: []),
			],
		};
	}

	withCheckboxUpdated($event: { control: FormControl }, index: number): void {
		if (this.inputTypes.value === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
			if ($event.control.value) {
				this.inputValues.controls.forEach((control, controlIndex: number) => {
					if (control.value && controlIndex !== index) {
						(control as FormGroup).controls.withCheckbox.patchValue(false);
					}
				});
			}
		}
	}
	changeMinMaxDate(event: any): void {
		if (event.event.control.value) {
			this.formGroup.get('min_date')?.patchValue(false);
			this.formGroup.get('max_date')?.patchValue(false);
		}
	}
	ngOnDestroy(): void {
		// on destroy remove controls
		this.removeAllControls();
	}

	generateDropdownValueInput({
		extraOptions,
		value,
		formGroup,
	}: {
		extraOptions?: string[];
		value?: string;
		formGroup: FormGroup;
	}): Dropdown<string> {
		const options = this.generateDropdownValueInputOptions({ extraOptions });
		const dropdownValueSchema = new Dropdown({
			key: 'dropdownValues',
			label: 'settings.form_builder.dropdown_values',
			placeholder: 'others.select',
			options,
			validation: {
				required: true,
			},
			config: {
				isSearchable: true,
			},
			value,
		});
		if (this.inputTypes?.value === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			formGroup.addControl('dropdownValues', this.inputsGenerator.generateFormControl(dropdownValueSchema));
		}
		return dropdownValueSchema;
	}

	generateDropdownValueInputOptions({ extraOptions }: { extraOptions?: string[] }) {
		const defaultDropdownOptions: string[] = this.excludedDropdownOptions?.length
			? Object.values(DROPDOWN_VALUES_INPUTS).filter(value => !this.excludedDropdownOptions.includes(value))
			: Object.values(DROPDOWN_VALUES_INPUTS);
		return [...defaultDropdownOptions, ...(extraOptions || [])].map((option: string, index: number) => {
			return {
				id: index,
				key: option,
				value: this.translateService.instant(`settings.dropdown_values.${convertCamelToSnake(option)}`),
			};
		});
	}

	onJoiningCheckboxChange({ isJoiningDate }: { isJoiningDate: boolean }): void {
		const joiningDateControl = this.formGroup.get('is_joining_date');
		const joiningDateTimeControl = this.formGroup.get('is_joining_date_time');
		isJoiningDate ? joiningDateTimeControl?.setValue(false) : joiningDateControl?.setValue(false);
	}
}
