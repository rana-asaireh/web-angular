import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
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
	inputKey = '';
	evaluationLevels = [
		{ value: EVALUATION_FORM_VALUES.EXCELLENT, label: 'settings.evaluation_form.excellent' },
		{ value: EVALUATION_FORM_VALUES.GOOD, label: 'settings.evaluation_form.good' },
		{ value: EVALUATION_FORM_VALUES.MODERATE, label: 'settings.evaluation_form.moderate' },
		{ value: EVALUATION_FORM_VALUES.MARGINAL, label: 'settings.evaluation_form.marginal' },
		{ value: EVALUATION_FORM_VALUES.POOR, label: 'settings.evaluation_form.poor' },
	];

	constructor() {}

	ngOnInit(): void {
		this.addCriteriaValueToForm();
	}

	addCriteriaValueToForm(): void {
		if (this.isPreview) {
			this.inputKey = this.criteria.display_name;
		} else {
			this.inputKey = this.criteria._id;
		}
		this.form.addControl(this.inputKey, new FormControl('', [Validators.required]));
	}

	get field(): any {
		return this.form.get(this.inputKey);
	}
}
