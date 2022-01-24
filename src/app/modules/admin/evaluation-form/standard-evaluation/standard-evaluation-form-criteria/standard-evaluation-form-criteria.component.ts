import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EVALUATION_FORM_QUESTION_TYPES, NUMBER_ROUND_2_DIGITS } from '@shared/constants';
import { ThemeVariables } from '@shared/models/evaluation-form-theme.model';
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
	@Input() index = 0;
	@Input() themeVariables: ThemeVariables = { isRadio: true };
	@Output() criterionValueChanged = new EventEmitter<any>();
	@Output() freeQuestionNameChanged = new EventEmitter<any>();
	isFreeQuestion = false;
	criterionValue!: InputBase<string | boolean>;
	criterionName!: InputBase<string>;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.isFreeQuestion = this.criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION;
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
				isReadOnly: !this.isPreview,
				classes: 'w-100',
				hideTopLabel: true,
				isNgbRadio: this.themeVariables.isRadio,
				values: this.getValues(this.criterion.type),
			},
			validation: { required: !this.isFreeQuestion },
		});
		console.log('=> ', this.criterionValue.config);
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criterionValue));
	}

	addCriterionNameToForm(): void {
		this.criterionName = new TextBox({
			key: 'display_name',
			label: '',
			validation: {
				required: !this.isFreeQuestion,
			},
			config: {
				hideTopLabel: true,
			},
		});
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
		if (!this.isPreview) {
			return;
		}
		if (this.isFreeQuestion) {
			this.form.get(this.criterionName.key)?.setValidators(Validators.required);
			this.form.get(this.criterionName.key)?.updateValueAndValidity();
		}
		this.criterionValueChanged.emit({ criterion: this.criterion, value: event.value });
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

	criterionNameChanged(event: any): void {
		if (this.isFreeQuestion) {
			if (event.control.value) {
				this.form.get(this.criterionValue.key)?.setValidators(Validators.required);
				this.form.get(this.criterionValue.key)?.updateValueAndValidity();
			} else {
				this.form.get(this.criterionValue.key)?.clearValidators();
				this.form.get(this.criterionValue.key)?.updateValueAndValidity();
			}
			this.freeQuestionNameChanged.emit({ id: this.criterion?._id, value: event.control.value });
		}
	}
}
