import {
	Component,
	OnInit,
	Input,
	AfterViewInit,
	ChangeDetectorRef,
	OnDestroy,
	Output,
	EventEmitter,
} from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import {
	Category,
	EvaluationContentToBeViewed,
	EvaluationMarkingCriterion,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { EvaluationFormThemeService } from '../../evaluation-form-theme/evaluation-form-theme.service';
import { ThemeVariables } from '@shared/models/evaluation-form-theme.model';
import { EVALUATION_FORM_QUESTION_TYPES, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { EvaluationFormService } from '../../evaluation-form.service';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit, AfterViewInit, OnDestroy {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() showTitle = false;
	@Input() showComment!: boolean;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] | undefined = [];
	@Input() evaluationFormName = '';
	@Input() interviewId = '';
	@Input() themeContent = '';
	@Input() scoreFullMark = 5;
	@Input() evaluationFormScore!: number;
	@Input() hideQuestionWeight = false;
	@Input() evaluationFormGeneralCommentsRequired?: boolean;
	@Input() contentToBeViewed?: EvaluationContentToBeViewed;
	@Input() content: any = null;
	@Input() logo: any;
	@Output() submitEvaluationFormEvent = new EventEmitter();
	@Output() totalScoreEvent = new EventEmitter();
	modalSchema: ModalWrapper = { title: 'talent_acquisition.view_evaluation', isSubmitButtonShown: false };
	categoryFormGroups: FormGroup[] = [];
	generalComments: InputBase<string> = new TextArea({
		key: 'general_comments',
		label: '',
		config: {
			rows: 7,
			autoResize: true,
			maxRows: 15,
		},
	});
	recommendationOptionsInput = new Radio({
		key: 'recommendation_options',
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [],
			isDisabled: false,
		},
		validation: { required: true },
	});
	evaluationInformation: { categoryId: string; score: number; allFreeQuestions: boolean; weight: number }[] = [];
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	themeVariables: ThemeVariables = {
		isRadio: true,
	};
	isLoading = true;

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private evaluationFormService: EvaluationFormService,
	) {}

	ngOnInit(): void {
		this.loadTheme();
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

	loadTheme(): void {
		if (this.themeContent) {
			this.applyTheme(this.themeContent);
			this.isLoading = false;
		} else {
			this.evaluationFormThemeService.getActive().subscribe(theme => {
				if (theme) {
					this.applyTheme(theme.content);
				}
				this.isLoading = false;
			});
		}
	}

	applyTheme(content: string): void {
		const style = document.createElement('style');
		style.id = 'evaluationFormThemeDesign';
		document.head.appendChild(style);
		// Check if isRadio variable in theme or not
		const isRadioMatch = content.match('isRadio [a-z]+');
		if (isRadioMatch?.length) {
			// This variable will define the type of radio inside the form
			// if false it will be normal radio button
			// if true it will be as buttons
			this.themeVariables.isRadio = isRadioMatch[0].split(' ')[1] === 'true';
			if (this.recommendationOptionsInput.config) {
				this.recommendationOptionsInput.config.isNgbRadio = this.themeVariables.isRadio;
			}

			if (!this.themeVariables.isRadio) {
				// Assign the width based on the number of criterias to maintain the general shape of design
				const radioWidth = (1 / this.markingCriteria.length) * 100 + '%';
				content += `.form-content .evaluation-category .evaluation-category-header .criteria-header > p { width: ${radioWidth} !important; }`;
				this.categories.forEach((category, index) => {
					const onlyYesOrNo = category.criteria.every(
						criteria => criteria.type === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
					);
					if (onlyYesOrNo) {
						// If this category only contains yes or no questions (hide criteria header)
						content += `.standard-evaluation-form .category-${index} .evaluation-category .evaluation-category-header .criteria-header { display: none !important; }`;
					} else {
						// Modify the yes_or_no width to match the headers, to fix the alignment of questions
						const modifyRadioSize =
							category.criteria.some(
								criteria => criteria.type === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
							) &&
							category.criteria.some(
								criteria =>
									criteria.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION ||
									criteria.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
							);
						if (modifyRadioSize) {
							content += `.category-${index} .custom-radio-container .custom-radio { width: ${radioWidth} !important; }`;
						}
					}
				});
			}
		}

		style.appendChild(document.createTextNode(content));
	}

	ngAfterViewInit(): void {
		if (this.formValue) {
			if (this.formValue?.interviewer_information?.date) {
				this.formValue.interviewer_information.date = generateDateObject(
					this.formValue.interviewer_information.date,
				);
			}
			this.form.patchValue(this.formValue, { emitEvent: true });
			this.setRecommendationOptionsValue(this.formValue);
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

	initializeFormGroup(): void {
		this.generalComments = {
			...this.generalComments,
			validation: { required: this.evaluationFormGeneralCommentsRequired },
		};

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

	prepareEvaluationInformation(): void {
		this.evaluationInformation = (this.categories as Category[]).map(category => {
			const numberOfFreeQuestions = category.criteria.filter(
				criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
			).length;
			return {
				categoryId: category._id,
				score:
					this.evaluationFormService.calculateCategoryScore(
						Object.values(category.criteria),
						category.weight,
					) || 0,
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
			this.totalScore = this.evaluationFormService.calculateTotalScore(
				reWeight,
				sum,
				this.scoreFullMark,
				this.evaluationInformation,
			);
			this.totalScoreEvent.emit(this.totalScore);
		}
	}

	ngOnDestroy(): void {
		const oldStyle = document.getElementById('evaluationFormThemeDesign');
		if (oldStyle) {
			oldStyle.remove();
		}
	}
}
