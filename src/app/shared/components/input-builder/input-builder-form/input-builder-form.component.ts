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
import { DynamicDocumentService } from 'src/app/modules/admin/dynamic-document/dynamic-document.service';
import { DynamicDocumentsList } from '@shared/models/dynamic-document.model';
import { DropDownValue } from '@shared/models/marital.model';

@Component({
	selector: 'hyr-input-builder-form',
	templateUrl: './input-builder-form.component.html',
	styleUrls: ['./input-builder-form.component.scss'],
})
export class InputBuilderFormComponent implements OnInit, OnDestroy {
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() hideMainFields = false; // to prevent edit pre-defined fields
	@Input() availableInputTypes: string[] = Object.values(INPUT_BUILDER_TYPES);
	@Input() additionalInputOptions: { key: string; value: string }[] = [];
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
			isSearchable: true,
		},
	});
	dropdownValues: InputBase<string> = new Dropdown({
		key: 'dropdownValues',
		label: 'settings.form_builder.dropdown_values',
		options: Object.values(DROPDOWN_VALUES).map((value: string, index: number) => {
			return {
				id: index,
				key: value,
				value: this.translateService.instant(`settings.dropdown_values.${convertCamelToSnake(value)}`),
			};
		}),
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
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
	dynamicDocument: InputBase<string> = new Dropdown({
		key: 'dynamic_document',
		label: 'settings.form_builder.dynamic_document',
		options: [],
		validation: {
			required: true,
		},
	});
	dynamicDocumentPage = 1;
	dynamicDocumentLastPage = 1;
	selectedCountryId = '';
	sliderRange = null;
	inputBuilderInputs = INPUT_BUILDER_TYPES;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translateService: TranslateService,
		public activeModal: NgbActiveModal,
		private fb: FormBuilder,
		private dynamicDocumentService: DynamicDocumentService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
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

		if (this.additionalInputOptions.length) {
			this.additionalInputOptions.forEach((additionalOption, index) => {
				this.inputTypes.options?.push({
					id: index + 6,
					key: additionalOption.key,
					value: additionalOption.value,
				});
			});
		}

		this.loadDynamicDocuments();

		// in update case init the values
		if (this.inputData) {
			this.isRequired.value = this.inputData?.validations?.exists;
			// TODO :: check the values for validations
			this.isNumber.value = this.inputData?.validations?.is_number;
			this.inputTypes.value = this.inputData.type || this.availableInputTypes[0];
			this.inputPlaceHolder.value = this.inputData.placeholder;
			this.inputLabel.value = this.inputData.label;
			this.dropdownValues.value = this.inputData.dropdown_values_key;
			this.dynamicDocument.value = this.inputData.dynamic_document;
		} else {
			this.isRequired.value = this.isInputRequired;
			this.inputTypes.value = this.availableInputTypes[0];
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

		if (this.inputTypes.value === INPUT_BUILDER_TYPES.DYNAMIC_DOCUMENT) {
			this.formGroup.addControl(
				this.dynamicDocument.key,
				this.inputsGenerator.generateFormControl(this.dynamicDocument),
			);
		}
	}

	removeAllControls(): void {
		this.formGroup.removeControl('inputTypes');
		this.formGroup.removeControl('inputLabel');
		this.formGroup.removeControl('inputPlaceHolder');
		this.formGroup.removeControl('isRequired');
		this.formGroup.removeControl('isNumber');
		this.formGroup.removeControl('inputLength');
		this.formGroup.removeControl('maxLength');
		this.formGroup.removeControl('withComment');
		this.formGroup.removeControl('inputValues');
		this.formGroup.removeControl('dropdownValues');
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

		if ($event.id === INPUT_BUILDER_TYPES.DYNAMIC_DOCUMENT) {
			this.formGroup.addControl(
				this.dynamicDocument.key,
				this.inputsGenerator.generateFormControl(this.dynamicDocument),
			);
		} else {
			this.formGroup.removeControl(this.dynamicDocument.key);
		}
	}

	dynamicDocumentsDropdownScrollEnd(): void {
		if (this.dynamicDocumentPage >= this.dynamicDocumentLastPage) {
			return;
		}
		this.dynamicDocumentPage++;
		this.loadDynamicDocuments(true);
	}

	loadDynamicDocuments(nextPage = false): void {
		this.dynamicDocumentService
			.getAll({ page: this.dynamicDocumentPage })
			.subscribe((data: DynamicDocumentsList) => {
				let options: DropDownValue[] = [];
				this.dynamicDocumentLastPage = data.totalPages;
				if (nextPage) {
					options = this.dynamicDocument.options || [];
				}
				options.push(
					...data.docs.map((document, index) => {
						return {
							id: index,
							key: document._id,
							value: document.name,
						};
					}),
				);
				this.dynamicDocument.options = options;
			});
	}

	ngOnDestroy(): void {
		// on destroy remove controls
		this.removeAllControls();
	}
}
