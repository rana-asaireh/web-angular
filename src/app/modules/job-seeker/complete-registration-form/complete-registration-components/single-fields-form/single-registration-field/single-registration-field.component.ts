import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { SingleRegistrationFieldService } from './single-registration-field.service';
import { InputBase } from '../../../../../../shared/components/form-inputs/input-base';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '../../../../../../shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-single-registration-field',
	templateUrl: './single-registration-field.component.html',
	styleUrls: ['./single-registration-field.component.scss'],
})
export class SingleRegistrationFieldComponent implements OnInit, OnChanges {
	@Input() field: any;

	@Input() formGroup: FormGroup = new FormGroup({});
	InputSchema: InputBase = {
		value: '',
		controlType: '',
		key: '',
		label: '',
		placeholder: '',
		validation: {},
		type: '',
		options: [],
		config: {},
	};

	constructor(
		private singleRegistrationFieldService: SingleRegistrationFieldService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		const keyLabel = changes?.field?.currentValue.name;
		console.log(changes?.field?.currentValue.name);
		this.InputSchema = this.singleRegistrationFieldService.generateInputFieldSchema(keyLabel);
		console.log(this.InputSchema);
		this.formGroup.addControl(keyLabel, this.inputsGenerator.generateFormControl(this.InputSchema));
	}
}
