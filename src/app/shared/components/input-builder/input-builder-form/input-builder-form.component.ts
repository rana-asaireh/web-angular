import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TranslateService } from '@ngx-translate/core';
import { convertCamelToSnake } from '@shared/utilities/string';

@Component({
	selector: 'hyr-input-builder-form',
	templateUrl: './input-builder-form.component.html',
	styleUrls: ['./input-builder-form.component.scss'],
})
export class InputBuilderFormComponent implements OnInit, OnDestroy {
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() availableInputTypes: string[] = Object.values(INPUT_BUILDER_TYPES);
	@Input() inputData: DynamicInput | undefined;
	@Input() formGroup: FormGroup = new FormGroup({});
	inputTypes: InputBase<string> = new Dropdown({
		key: 'inputTypes',
		label: 'settings.form_builder.input_type',
		value: 'text_input',
		options: [],
		validation: {
			required: true,
		},
		config: {
			translationsPrefix: 'settings.form_builder',
		},
	});
	dropdownValues: InputBase<string> = new Dropdown({
		key: 'dropdownValues',
		label: 'settings.form_builder.dropdown_values',
		options: Object.entries(DROPDOWN_VALUES).map(([key, value]: [string, string], index: number) => {
			return {
				id: index,
				key,
				value: this.translateService.instant(`settings.dropdown_values.${convertCamelToSnake(value)}`),
			};
		}),
		// [
		// {
		// 	id: 1,
		// 	key: DROPDOWN_VALUES.SECTORS,
		// 	value: this.translateService.instant('settings.dropdown_values.sectors'),
		// },
		// {
		// 	id: 2,
		// 	key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
		// 	value: this.translateService.instant('settings.dropdown_values.functional_areas'),
		// },
		// {
		// 	id: 3,
		// 	key: DROPDOWN_VALUES.COUNTRIES,
		// 	value: this.translateService.instant('settings.dropdown_values.countries'),
		// },
		// {
		// 	id: 4,
		// 	key: DROPDOWN_VALUES.CITIES,
		// 	value: this.translateService.instant('settings.dropdown_values.cities'),
		// },
		// {
		// 	id: 5,
		// 	key: DROPDOWN_VALUES.UNIVERSITIES,
		// 	value: this.translateService.instant('settings.dropdown_values.universities'),
		// },
		// {
		// 	id: 6,
		// 	key: DROPDOWN_VALUES.EDUCATION_LEVELS,
		// 	value: this.translateService.instant('settings.dropdown_values.education_levels'),
		// },
		// {
		// 	id: 7,
		// 	key: DROPDOWN_VALUES.STUDY_MAJORS,
		// 	value: this.translateService.instant('settings.dropdown_values.study_majors'),
		// },
		// {
		// 	id: 8,
		// 	key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
		// 	value: this.translateService.instant('settings.dropdown_values.experience_levels'),
		// },
		// {
		// 	id: 9,
		// 	key: DROPDOWN_VALUES.GENDERS,
		// 	value: this.translateService.instant('settings.dropdown_values.gender'),
		// },
		// {
		// 	id: 10,
		// 	key: DROPDOWN_VALUES.MARITAL_STATUSES,
		// 	value: this.translateService.instant('settings.dropdown_values.marital_statuses'),
		// },
		// {
		// 	id: 11,
		// 	key: DROPDOWN_VALUES.VISA_STATUSES,
		// 	value: this.translateService.instant('settings.dropdown_values.visa_statuses'),
		// },
		// {
		// 	id: 12,
		// 	key: DROPDOWN_VALUES.SKILLS,
		// 	value: this.translateService.instant('settings.dropdown_values.skills'),
		// },
		// {
		// 	id: 13,
		// 	key: DROPDOWN_VALUES.LANGUAGES,
		// 	value: this.translateService.instant('settings.dropdown_values.languages'),
		// },
		// {
		// 	id: 17,
		// 	key: DROPDOWN_VALUES.LOCATIONS,
		// 	value: this.translateService.instant('settings.dropdown_values.locations'),
		// },
		// {
		// 	id: 18,
		// 	key: DROPDOWN_VALUES.HIRING_SOURCES,
		// 	value: this.translateService.instant('settings.dropdown_values.hiring_sources'),
		// },
		// {
		// 	id: 19,
		// 	key: DROPDOWN_VALUES.HIRING_TYPES,
		// 	value: this.translateService.instant('settings.dropdown_values.hiring_types'),
		// },
		// {
		// 	id: 20,
		// 	key: DROPDOWN_VALUES.NATIONALITIES,
		// 	value: this.translateService.instant('settings.dropdown_values.nationalities'),
		// },
		// ],
		validation: {
			required: true,
		},
	});
	inputLabel: InputBase<string> = new TextArea({
		key: 'inputLabel',
		label: 'settings.form_builder.label',
		placeholder: 'settings.form_builder.label',
		validation: {
			required: true,
		},
		config: {
			rows: 2,
		},
	});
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
	inputPlaceHolder: InputBase<string> = new TextBox({
		key: 'inputPlaceHolder',
		label: 'settings.form_builder.placeholder',
		placeholder: 'settings.form_builder.placeholder',
	});
	isRequired: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isRequired',
		label: 'settings.form_builder.is_required',
		config: { hideTopLabel: true },
	});
	isNumber: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'isNumber',
		label: 'settings.form_builder.number',
		config: { hideTopLabel: true },
	});
	inputLength: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'inputLength',
		label: 'settings.form_builder.length',
		config: { hideTopLabel: true },
	});
	maxLength: InputBase<boolean> = new Checkbox({
		value: false,
		key: 'maxLength',
		type: 'number',
		label: 'settings.form_builder.maxLength',
		config: { hideTopLabel: true },
	});
	choice: InputBase<string> = new TextArea({
		key: 'choice',
		label: 'settings.form_builder.answer_choice',
		validation: {
			required: true,
		},
		config: { hideTopLabel: true, rows: 1 },
	});
	selectedCountryId = '';
	sliderRange = null;
	inputBuilderInputs = INPUT_BUILDER_TYPES;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translateService: TranslateService,
		public activeModal: NgbActiveModal,
		private fb: FormBuilder,
	) {}

	ngOnInit(): void {
		this.initializeForm();

		const ff = Object.keys(DROPDOWN_VALUES).map((key: string, index: number) => {
			return {
				id: index,
				key,
				value: this.translateService.instant(`settings.dropdown_values.${key}`),
			};
		});

		console.log(ff);
	}

	initializeForm(): void {
		// show sub/all input types options
		this.inputTypes.options = this.availableInputTypes.map((inputType: string, index: number) => {
			return {
				id: index,
				key: inputType,
				value: inputType,
			};
		});

		// in update case init the values
		if (this.inputData) {
			console.log(this.inputData?.validations);
			this.isRequired.value = this.inputData?.validations?.exists;
			// TODO :: check the values for validations
			this.isNumber.value = this.inputData?.validations?.is_number;
			this.inputTypes.value = this.inputData.type;
			this.inputPlaceHolder.value = this.inputData.placeholder;
			this.inputLabel.value = this.inputData.label;
			this.dropdownValues.value = this.inputData.dropdown_values_key;
		} else {
			this.isRequired.value = this.isInputRequired;
		}

		this.formGroup.addControl('inputTypes', this.inputsGenerator.generateFormControl(this.inputTypes));
		this.formGroup.addControl('inputLabel', this.inputsGenerator.generateFormControl(this.inputLabel));
		this.formGroup.addControl('inputPlaceHolder', this.inputsGenerator.generateFormControl(this.inputPlaceHolder));
		this.formGroup.addControl('isRequired', this.inputsGenerator.generateFormControl(this.isRequired));
		this.formGroup.addControl('isNumber', this.inputsGenerator.generateFormControl(this.isNumber));
		this.formGroup.addControl('inputLength', this.inputsGenerator.generateFormControl(this.inputLength));
		this.formGroup.addControl('maxLength', this.inputsGenerator.generateFormControl(this.maxLength));
		this.formGroup.addControl('withComment', this.inputsGenerator.generateFormControl(this.withComment));
		this.formGroup.addControl('inputValues', this.fb.array([]));

		// in update case init choices list values
		this.inputData?.options?.forEach((option: any) => {
			this.choice.value = option.option;
			this.withComment.value = option.with_comment;
			this.inputValues.push(
				new FormGroup({
					choice: this.inputsGenerator.generateFormControl(this.choice),
					withComment: this.inputsGenerator.generateFormControl(this.withComment),
				}),
			);
		});

		if (this.inputTypes.value === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			this.formGroup.addControl('dropdownValues', this.inputsGenerator.generateFormControl(this.dropdownValues));
		}
	}

	removeAllControls(): void {
		Object.keys(this.formGroup.controls).forEach((controlName: string) => {
			this.formGroup.removeControl(controlName);
		});
	}

	// list of answer options
	get inputValues(): FormArray {
		return this.formGroup.get('inputValues') as FormArray;
	}

	inputValuesGroup(index: number): FormGroup {
		return this.inputValues.controls[index] as FormGroup;
	}

	insertAnswer(): void {
		this.choice.value = '';
		this.inputValues.push(
			new FormGroup({
				choice: this.inputsGenerator.generateFormControl(this.choice),
				withComment: this.inputsGenerator.generateFormControl(this.withComment),
			}),
		);
	}

	removeInputValue(index: number): void {
		this.inputValues.removeAt(index);
	}

	lengthSliderRangeChanged($event: any): void {
		this.sliderRange = $event;
	}

	inputTypesChanged($event: any): void {
		if ($event.id === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			this.formGroup.addControl('dropdownValues', this.inputsGenerator.generateFormControl(this.dropdownValues));
		} else {
			this.formGroup.removeControl('dropdownValues');
		}
	}

	ngOnDestroy(): void {
		// on destroy remove controls
		this.removeAllControls();
	}
}
