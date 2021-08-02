import { Component, Input, OnInit } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-dynamic-input-painter',
	templateUrl: './dynamic-input-painter.component.html',
	styleUrls: ['./dynamic-input-painter.component.scss'],
})
export class DynamicInputPainterComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputData: DynamicInput | undefined;
	@Input() index = 0;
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
	inputSchemas: any = [];
	inputBuilderTypes = INPUT_BUILDER_TYPES;

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.generateInputSchema();
	}

	generateInputSchema(): void {
		switch (this.inputData?.type) {
			case this.inputBuilderTypes.FREE_TEXT.key:
				this.inputSchema = new TextBox({
					key: this.inputData.label,
					label: this.inputData.label,
					placeholder: this.inputData.placeholder ? this.inputData.placeholder : this.inputData.label,
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormControl(this.inputSchema),
				);
				break;

			case this.inputBuilderTypes.SINGLE_CHOICES.key:
				this.inputSchema = new Radio({
					key: this.inputData.label,
					label: '',
					config: {
						mainRadioLabel: this.inputData.label,
						hideTopLabel: true,
						radioListClasses: 'flex-column',
						values: this.inputData.options.map((inputOption: any) => {
							return { value: inputOption.option, label: inputOption.option };
						}),
					},
					// validation: {
					//     required: this.inputData?.validation?.exists,
					//     hideTopLabel: true
					// },
				});
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormControl(this.inputSchema),
				);
				break;

			case this.inputBuilderTypes.MULTIPLE_CHOICES.key:
				this.inputSchema = new Checkbox({
					key: this.inputData.label,
					label: this.inputData.label,
					value: true,
					config: {
						values: this.inputData?.options.map((option: any) => {
							return {
								key: option._id,
								value: option.option,
							};
						}),
					},
					// validation: {
					//     required: this.inputData?.validations?.exists,
					//     hideTopLabel: true
					// },
				});

				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormArray(this.inputSchema),
				);
				break;
		}
	}
}
