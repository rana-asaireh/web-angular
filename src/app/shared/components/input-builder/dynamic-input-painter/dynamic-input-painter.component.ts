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
	formGroup: FormGroup = new FormGroup({});

	@Input() inputData: DynamicInput | undefined;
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

	generateRandomNumber(max: number): number {
		return Math.floor(Math.random() * max);
	}

	generateInputSchema(): void {
		const randomKey = this.generateRandomNumber(1000);
		switch (this.inputData?.type) {
			case this.inputBuilderTypes.FREE_TEXT.key:
				this.inputSchema = new TextBox({
					key: this.inputData.label + randomKey,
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
					key: this.inputData.label + randomKey,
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
				this.inputData?.options.forEach((inputOption: any) => {
					const singleChoicesSchema = new Checkbox({
						key: inputOption.option + randomKey,
						label: inputOption.option,
						value: inputOption.option,
						config: {
							hideTopLabel: true,
						},
						// validation: {
						//     required: this.inputData?.validations?.exists,
						//     hideTopLabel: true
						// },
					});
					this.inputSchemas.push(singleChoicesSchema);
					this.formGroup.addControl(
						inputOption.option + randomKey,
						this.inputsGenerator.generateFormControl(singleChoicesSchema),
					);
				});
				break;
		}
	}
}
