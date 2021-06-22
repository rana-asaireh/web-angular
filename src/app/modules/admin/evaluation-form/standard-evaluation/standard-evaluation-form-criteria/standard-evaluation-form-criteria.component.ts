import { Component, OnInit, Input } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { EVALUATION_FORM_VALUES } from '@shared/constants';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criteria: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	criteriaValue!: InputBase<string | boolean>;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCriteriaValueToForm();
	}

	addCriteriaValueToForm(): void {
		let inputKey = '';
		if (this.isPreview) {
			inputKey = this.criteria.display_name;
		} else {
			inputKey = this.criteria._id;
		}
		this.criteriaValue = new Radio({
			key: inputKey,
			value: false,
			label: '',
			config: {
				classes: 'container-radio xlg mx-0',
				values: [
					{ value: EVALUATION_FORM_VALUES.EXCELLENT, label: '', classes: 'container-radio xlg' },
					{ value: EVALUATION_FORM_VALUES.VERY_GOOD, label: '', classes: 'container-radio xlg' },
					{ value: EVALUATION_FORM_VALUES.GOOD, label: '', classes: 'container-radio xlg' },
					{ value: EVALUATION_FORM_VALUES.FAIR, label: '', classes: 'container-radio xlg' },
					{ value: EVALUATION_FORM_VALUES.POOR, label: '', classes: 'container-radio xlg' },
				],
			},
			validation: { required: true },
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criteriaValue));
	}
}
