import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-input-builder-form',
	templateUrl: './input-builder-form.component.html',
	styleUrls: ['./input-builder-form.component.scss'],
})
export class InputBuilderFormComponent implements OnInit {
	@Input() action = 'create';
	@Input() showValidations = true;
	@Input() inputData: DynamicInput | undefined;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	inputTypes: InputBase<string> = new Dropdown({
		key: 'inputTypes',
		label: 'settings.form_builder.input_type',
		value: 'free_text',
		options: [
			{ id: 1, key: INPUT_BUILDER_TYPES.FREE_TEXT.key, value: INPUT_BUILDER_TYPES.FREE_TEXT.value },
			{ id: 2, key: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES.key, value: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES.value },
			{ id: 3, key: INPUT_BUILDER_TYPES.SINGLE_CHOICES.key, value: INPUT_BUILDER_TYPES.SINGLE_CHOICES.value },
			{ id: 4, key: INPUT_BUILDER_TYPES.DROPDOWN_VALUES.key, value: INPUT_BUILDER_TYPES.DROPDOWN_VALUES.value },
			{ id: 3, key: INPUT_BUILDER_TYPES.DROPDOWN_LIST.key, value: INPUT_BUILDER_TYPES.DROPDOWN_LIST.value },
			{ id: 3, key: INPUT_BUILDER_TYPES.UPLOAD.key, value: INPUT_BUILDER_TYPES.UPLOAD.value },
		],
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
			labelClasses: 'font-weight-bold mx-0',
			hideTopLabel: true,
			isSwitch: true,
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
	choice: InputBase<string> = new TextArea({
		key: 'choice',
		label: 'settings.form_builder.answer_choice',
		config: { hideTopLabel: true, row: 1 },
	});
	selectedCountryId = '';
	sliderRange = null;
	inputBuilderInputs = INPUT_BUILDER_TYPES;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private fb: FormBuilder,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		if (this.inputData) {
			this.action = 'update';
		}
	}

	initializeForm(): void {
		// in update case init the values
		if (this.inputData) {
			this.withComment.value = this.inputData?.with_comment;
			this.isRequired.value = this.inputData?.validations?.exists;
			this.inputTypes.value = this.inputData.type;
			this.inputPlaceHolder.value = this.inputData.placeholder;
			this.inputLabel.value = this.inputData.label;
		}
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.inputTypes,
			this.inputLabel,
			this.inputPlaceHolder,
			this.isRequired,
			this.isNumber,
			this.inputLength,
			this.withComment,
		]);

		this.formGroup.addControl('inputValues', this.fb.array([]));
		// in update case init choices list values
		this.inputData?.options.forEach((option: any) => {
			this.choice.value = option.option;
			this.inputValues.push(
				new FormGroup({
					choice: this.inputsGenerator.generateFormControl(this.choice),
				}),
			);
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
			}),
		);
	}

	removeInputValue(index: number): void {
		this.inputValues.removeAt(index);
	}

	lengthSliderRangeChanged($event: any): void {
		this.sliderRange = $event;
	}

	formatPayLoad(): any {
		const formValues = this.formGroup.value;
		return {
			placeholder: formValues.inputPlaceHolder ? formValues.inputPlaceHolder : '',
			label: formValues.inputLabel,
			type: formValues.inputTypes,
			with_comment: formValues.withComment ? formValues.withComment : false,
			validations: {
				exists: !!formValues.isRequired,
			},
			options: formValues.inputValues.map((option: any) => {
				return {
					option: option.choice,
				};
			}),
		};
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.formSubmitted.emit({ value: this.formatPayLoad(), action: this.action });
		}
	}
}
