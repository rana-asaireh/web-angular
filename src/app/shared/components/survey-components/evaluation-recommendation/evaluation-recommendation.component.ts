import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { EvaluationFormGetModel } from '@shared/models/evaluation-forms.model';
import { SurveyGetModel } from '@shared/models/survey.model';
@Component({
	selector: 'hyr-evaluation-recommendation',
	templateUrl: './evaluation-recommendation.component.html',
	styleUrls: ['./evaluation-recommendation.component.scss'],
})
export class EvaluationRecommendationComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() namesDuplicated = false;
	@Input() evaluationFormDetails: EvaluationFormGetModel | undefined;
	@Input() surveyDetails: SurveyGetModel | undefined;
	recommendationOptions: FormArray = new FormArray([]);
	optionName = new TextBox({
		key: 'name',
		label: 'settings.evaluation_form.name',
		validation: {
			required: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('recommendation_options', this.recommendationOptions);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.evaluationFormDetails?.currentValue) {
			this.recommendationOptions.clear();
			this.evaluationFormDetails?.recommendation_options.forEach(recommendationOption => {
				this.addNewRecommendationOption(recommendationOption);
			});
		}
		if (changes.surveyDetails?.currentValue) {
			this.recommendationOptions.clear();
			this.surveyDetails?.recommendation_options.forEach(recommendationOption => {
				this.addNewRecommendationOption(recommendationOption);
			});
		}
	}

	addNewRecommendationOption(formValue?: any): void {
		const formGroup = this.inputsGenerator.generateFormGroup([this.optionName]);
		if (formValue) {
			formGroup.patchValue(formValue);
		}
		this.recommendationOptions.push(formGroup);
	}

	removeRecommendationOption(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.evaluation_form.remove_recommendation_option_confirmation',
		);
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result
			.then(
				() => {
					this.recommendationOptions.removeAt(index);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
