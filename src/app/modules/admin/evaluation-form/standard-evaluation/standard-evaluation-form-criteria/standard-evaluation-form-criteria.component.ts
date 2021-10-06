import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criteria: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Output() criterionValueChanged = new EventEmitter<any>();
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
			label: '',
			config: {
				classes: 'w-100',
				hideTopLabel: true,
				isNgbRadio: true,
				values: this.markingCriteria.map(markingCriterion => {
					return {
						value: markingCriterion.value,
						label: `${markingCriterion.value}% ` + markingCriterion.name,
					};
				}),
			},
			validation: { required: true },
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criteriaValue));
	}

	criteriaValueUpdated(event: any): void {
		this.criterionValueChanged.emit({ id: this.criteria._id, value: event.value });
	}
}
