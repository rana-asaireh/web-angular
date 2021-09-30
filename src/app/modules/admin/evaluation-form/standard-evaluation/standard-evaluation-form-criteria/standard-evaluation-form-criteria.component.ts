import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants';
import { Criterion, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criterion!: Criterion;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Output() criterionValueChanged = new EventEmitter<any>();
	criterionValue!: InputBase<string | boolean>;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addCriteriaValueToForm();
	}

	addCriteriaValueToForm(): void {
		let inputKey = '';
		if (this.isPreview) {
			inputKey = this.criterion.display_name;
		} else {
			inputKey = this.criterion._id;
		}
		this.criterionValue = new Radio({
			key: inputKey,
			label: '',
			config: {
				classes: 'w-100',
				hideTopLabel: true,
				isNgbRadio: true,
				values: this.getValues(this.criterion.type),
			},
			validation: { required: true },
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criterionValue));
	}

	criterionValueUpdated(event: any): void {
		this.criterionValueChanged.emit({ id: this.criterion._id, value: event.value });
	}

	getValues(type: string): any[] {
		let values = [];
		if (type === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION) {
			values = [
				{ value: 'yes', label: 'settings.evaluation_form.yes' },
				{ value: 'no', label: 'settings.evaluation_form.no' },
			];
		} else {
			values = this.markingCriteria.map(markingCriterion => {
				return {
					value: markingCriterion.value,
					label: `${markingCriterion.value}% ` + markingCriterion.name,
				};
			});
		}
		return values;
	}
}
