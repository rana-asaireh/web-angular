import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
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
	@Output() criterionValueChanged = new EventEmitter<any>();
	criteriaValue!: InputBase<string | boolean>;

	constructor(private inputsGeneratorService: InputsGeneratorService, private translateService: TranslateService) {}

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
			label: '',
			config: {
				classes: 'w-100',
				hideTopLabel: true,
				isNgbRadio: true,
				values: [
					{
						value: EVALUATION_FORM_VALUES.EXCELLENT,
						label: '100% ' + this.translateService.instant('settings.evaluation_form.excellent'),
					},
					{
						value: EVALUATION_FORM_VALUES.GOOD,
						label: '80% ' + this.translateService.instant('settings.evaluation_form.good'),
					},
					{
						value: EVALUATION_FORM_VALUES.MODERATE,
						label: '60% ' + this.translateService.instant('settings.evaluation_form.moderate'),
					},
					{
						value: EVALUATION_FORM_VALUES.MARGINAL,
						label: '40% ' + this.translateService.instant('settings.evaluation_form.marginal'),
					},
					{
						value: EVALUATION_FORM_VALUES.POOR,
						label: '20% ' + this.translateService.instant('settings.evaluation_form.poor'),
					},
				],
			},
			validation: { required: true },
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criteriaValue));
	}

	criteriaValueUpdated(event: any): void {
		this.criterionValueChanged.emit({ id: this.criteria._id, value: event.value });
	}
}
