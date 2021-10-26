import { Component, OnInit, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { Category, EvaluationMarkingCriterion, RecommendationOption } from '@shared/models/evaluation-forms.model';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { generateDateObject } from '@shared/utilities/dates';
import { EVALUATION_FORM_QUESTION_TYPES, NUMBER_ROUND_2_DIGITS } from '@shared/constants';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit, AfterViewInit {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() showTitle = false;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] | undefined = [];
	categoryFormGroups: FormGroup[] = [];
	generalComments: InputBase<string> = new TextArea({
		key: 'general_comments',
		label: '',
		config: {
			rows: 7,
		},
	});
	recommendationOptionsInput = new Radio({
		key: 'recommendation_options',
		label: '',
		config: {
			classes: 'w-100',
			hideTopLabel: true,
			isNgbRadio: true,
			values: [],
		},
		validation: { required: true },
	});
	evaluationInformation: { categoryId: string; score: number; allFreeQuestions: boolean; weight: number }[] = [];
	scoreFullMark = 5;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initializeFormGroup();
		this.prepareEvaluationInformation();
		if (this.recommendationOptions && this.recommendationOptionsInput.config) {
			this.recommendationOptionsInput.config.values = this.recommendationOptions.map(recommendationOption => {
				return {
					value: recommendationOption.name,
					label: recommendationOption.name,
				};
			});
		}
	}

	ngAfterViewInit(): void {
		if (this.formValue) {
			this.form.patchValue(this.formValue);
			this.setRecommendationOptionsValue(this.formValue);
			this.setInterviewerDate(this.formValue);
			this.ref.detectChanges();
		}
		if (this.disableForm) {
			this.form.disable();
			this.ref.detectChanges();
		}
	}

	setRecommendationOptionsValue(formValue: any): void {
		if (formValue.recommendation_options && formValue.recommendation_options.length) {
			const selectedOption = (formValue.recommendation_options as RecommendationOption[]).find(
				option => option.selected,
			);
			this.form.patchValue({
				recommendation_options: selectedOption?.name,
			});
		}
	}

	setInterviewerDate(formValue: any): void {
		if (formValue.interviewer_information) {
			this.form.patchValue({
				interviewer_information: { date: generateDateObject(formValue.interviewer_information.date) },
			});
		}
	}

	initializeFormGroup(): void {
		this.form.addControl(
			this.generalComments.key,
			this.inputsGeneratorService.generateFormControl(this.generalComments),
		);
		if (this.recommendationOptions && this.recommendationOptions.length) {
			this.form.addControl(
				this.recommendationOptionsInput.key,
				this.inputsGeneratorService.generateFormControl(this.recommendationOptionsInput),
			);
		}
		if (this.categories) {
			for (const category of this.categories) {
				const catFormGroup = new FormGroup({});
				this.categoryFormGroups.push(catFormGroup);
				if (this.isPreview) {
					this.form.addControl(category.name, catFormGroup);
				} else {
					this.form.addControl(category._id, catFormGroup);
				}
			}
		}
	}

	submitEvaluationForm(): void {
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.form.valid && this.freeQuestionsNamesValid(this.categories)) {
			const modalReference = this.modalService.open(ModalComponent);
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.submit_evaluation_confirmation_header',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'talent_acquisition.submit_evaluation_confirmation_body',
			);
			modalReference.result.then(
				() => {
					this.modal.close();
				},
				() => {},
			);
		}
	}

	freeQuestionsNamesValid(categories: Category[]): boolean {
		let valid = true;
		const categoryValues = Object.entries(this.form.value)
			.filter(([key]) => categories.find(category => category._id === key))
			.map(([, value]) => value);
		categoryValues.forEach(categoryValue => {
			const displayNamesValues = Object.entries(categoryValue as any)
				.filter(([key, value]) => key.includes('display_name_') && value)
				.map(([, value]) => value);
			valid = valid && new Set(displayNamesValues).size === displayNamesValues.length;
		});
		return valid;
	}

	prepareEvaluationInformation(): void {
		this.evaluationInformation = (this.categories as Category[]).map(category => {
			const numberOfFreeQuestions = category.criteria.filter(
				criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
			).length;
			return {
				categoryId: category._id,
				score: 0,
				allFreeQuestions: numberOfFreeQuestions === category.criteria.length,
				weight: category.weight,
			};
		});
	}

	categoryScoreChanged(event: { id: string; score: number }): void {
		const sum = this.evaluationInformation
			.filter(info => info.score || !info.allFreeQuestions)
			.reduce((total, info) => total + info.weight, 0);
		const categoryToUpdate = this.evaluationInformation.find(category => category.categoryId === event.id);
		if (categoryToUpdate) {
			categoryToUpdate.score = event.score;
			const reWeight = !!this.evaluationInformation.filter(info => !info.score && info.allFreeQuestions).length;
			this.calculateTotalScore(reWeight, sum);
		}
	}

	calculateTotalScore(reWeight: boolean, weightSum: number): void {
		this.totalScore = 0;
		this.evaluationInformation.forEach(evaluationInformationItem => {
			this.totalScore += reWeight
				? (evaluationInformationItem.score * 100.0) / weightSum
				: evaluationInformationItem.score;
		});
		// the calculated score is out of 100, convert it to out of 5
		this.totalScore = this.totalScore / 20.0;
	}
}
