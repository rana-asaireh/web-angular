import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';

@Component({
	selector: 'hyr-dynamic-input-painter',
	templateUrl: './dynamic-input-painter.component.html',
	styleUrls: ['./dynamic-input-painter.component.scss'],
})
export class DynamicInputPainterComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputData: DynamicInput | undefined;
	@Input() index = 0;
	@Input() disabled = false;
	inputSchema: InputBase<any> = {
		config: undefined,
		controlType: undefined,
		key: '',
		label: '',
		options: undefined,
		placeholder: undefined,
		subLabel: undefined,
		type: undefined,
		validation: undefined,
		value: undefined,
	};
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	comment!: InputBase<string>;
	DROPDOWN_VALUES_SECTION_TYPES = DROPDOWN_VALUES_SECTION_TYPES;

	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		if (this.inputData) {
			this.comment = new TextArea({
				key: this.inputData.label + '_comment',
				label: '',
				value: '',
				placeholder: 'settings.form_builder.please_clarify_your_answer',
				validation: {
					required: true,
				},
				config: {
					hideTopLabel: true,
					classes: 'mt-2',
				},
			});
			this.generateInputSchema();
		}
	}

	generateInputSchema(): void {
		switch (this.inputData?.type) {
			case this.inputBuilderTypes.FREE_TEXT.key:
				this.inputSchema = new TextArea({
					key: this.inputData.label,
					label: this.inputData.label,
					value: this.inputData.answer ? this.inputData.answer[0] : '',
					placeholder: this.inputData.placeholder ? this.inputData.placeholder : this.inputData.label,
					config: {
						isReadOnly: this.disabled,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});

				this.addSchemaControl();
				break;

			case this.inputBuilderTypes.SINGLE_CHOICES.key:
				this.inputSchema = new Radio({
					key: this.inputData.label,
					label: '',
					value: this.inputData.answer ? this.inputData.answer[0] : '',
					config: {
						isReadOnly: this.disabled,
						mainRadioLabel: this.inputData.label,
						hideTopLabel: true,
						radioListClasses: 'flex-column',
						values: this.inputData.options.map((inputOption: any) => {
							return { value: inputOption.option, label: inputOption.option };
						}),
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});
				this.addSchemaControl();
				break;

			case this.inputBuilderTypes.MULTIPLE_CHOICES.key:
				this.inputSchema = new Checkbox({
					key: this.inputData.label,
					label: this.inputData.label,
					value: false,
					config: {
						isReadOnly: this.disabled,
						checkedValues: this.inputData?.answer,
						values: this.inputData?.options.map((option: any) => {
							return {
								key: option._id,
								value: option.option,
							};
						}),
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});

				this.addSchemaControl('array');
				break;
			case this.inputBuilderTypes.DROPDOWN_VALUES.key:
				this.inputSchema = new Dropdown({
					key: this.inputData.label,
					label: this.inputData.label,
					value: this.inputData.answer ? this.inputData.answer[0] : '',
					config: {
						isReadOnly: this.disabled,
						isSearchable: true,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});
				// no need here to add the dropdown to from as the dropdown-values-renderer will add it
				break;
			case this.inputBuilderTypes.DROPDOWN_LIST.key:
				this.inputSchema = new Dropdown({
					key: this.inputData.label,
					label: this.inputData.label,
					value: this.inputData.answer ? this.inputData.answer[0] : '',
					config: {
						isReadOnly: this.disabled,
						isSearchable: true,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
					options: this.inputData?.options.map((option1: { _id: string; option: string }, index) => {
						return {
							id: index,
							key: option1._id,
							value: option1.option,
						};
					}),
				});
				this.addSchemaControl();
				break;
		}
		if (this.inputData?.with_comment) {
			if (this.comment.config && this.disabled) {
				this.comment.config.isReadOnly = true;
			}
			this.comment.value = this.inputData.comment;
			this.formGroup.addControl(
				this.inputData.label + '_comment',
				this.inputsGenerator.generateFormControl(this.comment),
			);
		}
		this.ref.detectChanges();
	}

	addSchemaControl(type: string = 'control'): void {
		switch (type) {
			case 'control':
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormControl(this.inputSchema),
				);
				break;
			case 'array':
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormArray(this.inputSchema),
				);
		}
	}
}
