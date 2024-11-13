import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ThemeVariables } from '@shared/models/evaluation-form-theme.model';
import { Criterion, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';
import { EVALUATION_FORM_QUESTION_TYPES, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { ConvertScorePipe } from '@shared/pipes/convert-score.pipe';
import { DecimalPipe } from '@angular/common';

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
	@Input() canSkipQuestion!: boolean;
	@Input() evaluationFormScore!: number;
	@Input() hideQuestionWeight = false;
	@Output() criterionValueChanged = new EventEmitter<any>();
	@Output() freeQuestionNameChanged = new EventEmitter<any>();
	isFreeQuestion = false;
	criterionSkipValue!: DynamicInput;
	criterionValue!: InputBase<string | boolean>;
	criterionName!: InputBase<string>;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private convertScore: ConvertScorePipe,
		private decimalPipe: DecimalPipe,
	) {}

	ngOnInit(): void {
		this.isFreeQuestion = this.criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION;
		if (!this.criterion.display_name) {
			this.addCriterionNameToForm();
		}
		this.addCriteriaValueToForm();
		this.addCriteriaSkipToForm();
	}

	addCriteriaSkipToForm(): void {
		const inputKey = this.criterion?._id + 'skip';
		this.criterionSkipValue = {
			key: inputKey,
			label: 'settings.evaluation_form.skip',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				isReadOnly: this.isPreview,
				hideTopLabel: true,
			},
		};
	}

	addCriteriaValueToForm(): void {
		const inputKey = this.criterion._id;
		this.criterionValue = new Radio({
			key: inputKey,
			label: '',
			config: {
				isDisabled: this.isPreview,
				hideTopLabel: true,
				isNgbRadio: this.themeVariables.isRadio,
				values: this.getValues(this.criterion.type),
				isThemedRadioGroup: true,
			},
			validation: { required: !this.criterion?.not_calculated && !this.criterion.optional },
		});
		this.form.addControl(inputKey, this.inputsGeneratorService.generateFormControl(this.criterionValue));
	}

	addCriterionNameToForm(): void {
		this.criterionName = new TextArea({
			key: 'display_name',
			label: '',
			validation: {
				required: !this.criterion?.not_calculated && !this.criterion.optional,
			},
			config: {
				isReadOnly: this.isPreview,
				hideTopLabel: true,
				autoResize: true,
				maxRows: 10,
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
		if (this.isFreeQuestion && this.criterionName) {
			this.form.get(this.criterionName?.key)?.setValidators(Validators.required);
			this.form.get(this.criterionName?.key)?.updateValueAndValidity();
		}
		this.criterionValueChanged.emit({
			criterion: this.criterion,
			value: event.value,
			not_calculated: !!this.form.get(this.criterion._id + 'skip')?.value,
		});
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
					label:
						(!this.hideQuestionWeight
							? this.decimalPipe.transform(
									this.convertScore.transform(markingCriterion.value, this.evaluationFormScore),
									NUMBER_ROUND_2_DIGITS,
							  ) + (this.evaluationFormScore === 100 ? '% ' : ' ')
							: '') + markingCriterion.name,
				};
			});
		}
		return values;
	}

	criterionNameChanged(event: any): void {
		if (this.isFreeQuestion) {
			this.freeQuestionNameChanged.emit({ id: this.criterion?._id, value: event.control.value });
		}
	}

	skipCheckboxUpdated(event: any): void {
		const displayNameForm = this.form.get('display_name_' + this.criterion._id);
		const valueForm = this.form.get(this.criterion._id);
		!event.event?.control?.value && !this.criterion.optional
			? (displayNameForm?.setValidators(Validators.required), valueForm?.setValidators(Validators.required))
			: (displayNameForm?.clearValidators(), valueForm?.clearValidators());

		this.form.get(this.criterion._id)?.updateValueAndValidity();
		this.criterionValueChanged.emit({
			criterion: this.criterion,
			value: this.form.get(this.criterion._id)?.value || 0,
			not_calculated: !!event.event.control.value,
		});
	}
}
