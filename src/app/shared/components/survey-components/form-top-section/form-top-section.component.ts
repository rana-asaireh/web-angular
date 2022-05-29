import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-form-top-section',
	templateUrl: './form-top-section.component.html',
	styleUrls: ['./form-top-section.component.scss'],
})
export class FormTopSectionComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	// will be available on update
	@Input() evaluationNameVal = '';
	evaluationName: InputBase<string> = new TextBox({
		key: 'evaluationName',
		label: '',
		placeholder: 'settings.evaluation_form.enter_evaluation_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	get weightsGroup(): any {
		return this.formGroup.get('weights') as FormGroup;
	}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.formGroup.addControl('evaluationName', this.inputsGenerator.generateFormControl(this.evaluationName));

		// fill name for update
		if (this.evaluationNameVal) {
			this.formGroup.patchValue({ evaluationName: this.evaluationNameVal });
		}
	}
}
