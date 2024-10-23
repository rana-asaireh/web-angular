import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EvaluationFormGetModel } from '@shared/models/evaluation-forms.model';
import { SurveyGetModel } from '@shared/models/survey.model';
import { DEFAULT_EVALUATION_FORM_SCORE } from '@shared/constants/general';
@Component({
	selector: 'hyr-marking-criteria-form',
	templateUrl: './marking-criteria-form.component.html',
	styleUrls: ['./marking-criteria-form.component.scss'],
})
export class MarkingCriteriaFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() evaluationFormDetails: EvaluationFormGetModel | undefined;
	@Input() surveyFormDetails: SurveyGetModel | undefined;
	@Input() namesDuplicated = false;
	@Input() valuesDuplicated = false;
	@Input() fromSurvey = false;
	@Input() evaluationFormScore!: number;
	@Input() enableLineScore!: boolean;
	markingCriteria: FormArray = new FormArray([]);
	markingCriterionName = new TextBox({
		key: 'name',
		label: 'settings.survey.name',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
	});
	markingCriterionValue!: TextBox;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.fromSurvey
			? this.formGroup.addControl('survey_marking_criteria', this.markingCriteria)
			: this.formGroup.addControl('evaluation_marking_criteria', this.markingCriteria);
		if (this.markingCriterionValue) {
			this.addNewMarkingCriterionForm();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.evaluationFormScore && changes.evaluationFormScore?.currentValue !== undefined) {
			this.markingCriterionValue = new TextBox({
				key: 'value',
				label: 'settings.survey.value',
				placeholder: 'others.enter_v2',
				type: 'number',
				validation: {
					required: true,
					min: 1,
					...((this.evaluationFormScore === DEFAULT_EVALUATION_FORM_SCORE || this.enableLineScore) && {
						max: this.evaluationFormScore,
					}),
				},
			});
		}
		if (changes.evaluationFormDetails?.currentValue) {
			this.markingCriteria.clear();
			this.evaluationFormDetails?.evaluation_marking_criteria.forEach(markingCriterionFormValue => {
				this.addNewMarkingCriterionForm(markingCriterionFormValue);
			});
		}
		if (changes.surveyFormDetails?.currentValue) {
			this.markingCriteria.clear();
			this.surveyFormDetails?.survey_marking_criteria.forEach(markingCriterionFormValue => {
				this.addNewMarkingCriterionForm(markingCriterionFormValue);
			});
		}
	}

	addNewMarkingCriterionForm(formValue?: any): void {
		const formGroup = this.inputsGenerator.generateFormGroup([
			this.markingCriterionName,
			this.markingCriterionValue,
		]);
		if (formValue) {
			formGroup.patchValue(formValue);
		}
		this.markingCriteria.push(formGroup);
	}

	removeMarkingCriterionForm(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.evaluation_form.remove_marking_criterion_confirmation',
		);
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result
			.then(
				() => {
					this.markingCriteria.removeAt(index);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
