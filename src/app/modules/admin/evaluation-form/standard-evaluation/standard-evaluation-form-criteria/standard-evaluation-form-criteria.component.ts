import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants';
import { Criterion, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit, OnDestroy {
	@Input() criterion!: Criterion;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() index = 0;
	@Output() criterionValueChanged = new EventEmitter<any>();
	criterionValue!: InputBase<string | boolean>;
	criterionName: InputBase<string> = new TextBox({
		key: 'display_name',
		label: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		if (!this.criterion.display_name) {
			this.addCriterionNameToForm();
		}
		this.addCriteriaValueToForm();
	}

	addCriteriaValueToForm(): void {
		let inputKey = '';
		if (this.isPreview) {
			inputKey = this.criterion.display_name || this.index.toString();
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

	addCriterionNameToForm(): void {
		if (this.isPreview) {
			this.criterionName.key = 'display_name_' + this.index;
		} else {
			this.criterionName.key = 'display_name_' + this.criterion._id;
		}
		this.form.addControl(
			this.criterionName.key,
			this.inputsGeneratorService.generateFormControl(this.criterionName),
		);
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

	ngOnDestroy(): void {
		if (this.isPreview) {
			this.form.removeControl(this.criterion.display_name || this.index.toString());
			this.form.removeControl('display_name_' + this.index);
		} else {
			this.form.removeControl(this.criterion._id);
			this.form.removeControl('display_name_' + this.criterion._id);
		}
	}
}
