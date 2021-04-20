import { Component, OnInit, Input } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criteria: any;
	@Input() form: FormGroup = new FormGroup({});
	criteriaValue!: InputBase<string | boolean>;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCriteriaValueToForm();
	}

	addCriteriaValueToForm(): void {
		this.criteriaValue = new Radio({
			key: this.criteria.display_name,
			value: false,
			label: '',
			config: {
				classes: 'container-radio xlg mx-0',
				values: [
					{ value: 'excellent', label: '' },
					{ value: 'veryGood', label: '' },
					{ value: 'good', label: '' },
					{ value: 'fair', label: '' },
					{ value: 'poor', label: '' },
				],
			},
			validation: { required: true },
		});
		this.form.addControl(
			this.criteria.display_name,
			this.inputsGeneratorService.generateFormControl(this.criteriaValue),
		);
	}
}
