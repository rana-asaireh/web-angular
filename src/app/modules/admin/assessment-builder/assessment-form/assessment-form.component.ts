import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Location } from '@angular/common';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Assessment, AssessmentQuestion } from '@shared/models/assessment.model';
import { AssessmentsService } from '../services/assessments.service';
import { Subscription } from 'rxjs';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-assessment-form',
	templateUrl: './assessment-form.component.html',
	styleUrls: ['./assessment-form.component.scss'],
})
export class AssessmentFormComponent implements OnInit, OnDestroy {
	formGroup: FormGroup = new FormGroup({});
	nameInput: DynamicInput | undefined;
	timeInput: DynamicInput | undefined;
	scoreInput: DynamicInput | undefined;
	passScoreInput: DynamicInput | undefined;
	descriptionInput: DynamicInput | undefined;
	numberOfQuestions: InputBase<number> = new InputBase({
		key: 'numberOfQuestions',
		label: '',
		config: {
			isReadOnly: true,
			min: 1,
		},
		value: 1,
	});
	assessmentId!: string;
	isFormSubmitted = false;
	assessment: Assessment = {
		questions: [],
	};
	subscriptions: Subscription[] = [];
	isLoading = false;

	constructor(
		private location: Location,
		private fb: FormBuilder,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private assessmentService: AssessmentsService,
		private inputBuilderService: InputBuilderService,
		private inputsGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
	) {
		this.formGroup = this.fb.group({ questions: this.fb.array([]) });
	}

	ngOnInit(): void {
		this.initialInputs();
		const subscription = this.route.paramMap.subscribe((params: ParamMap) => {
			this.assessmentId = params.get('id') as string;
			if (this.assessmentId) {
				this.loadAssessmentDetails(this.assessmentId);
			} else {
				this.addQuestion();
			}
		});
		this.subscriptions.push(subscription);
	}

	get questions(): FormArray {
		return this.formGroup.controls.questions as FormArray;
	}

	initialInputs(): void {
		this.nameInput = {
			key: 'name',
			label: 'assessment_builder.assessment.name',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		};
		this.timeInput = {
			key: 'time',
			label: 'assessment_builder.assessment.time',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
			},
		};
		this.scoreInput = {
			key: 'score',
			label: 'assessment_builder.assessment.score',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
			},
		};
		this.passScoreInput = {
			key: 'pass_score',
			label: 'assessment_builder.assessment.pass_score',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
			},
		};
		this.descriptionInput = {
			key: 'description',
			label: 'assessment_builder.assessment.description',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			validations: {},
		};
		this.formGroup.addControl(
			this.numberOfQuestions.key,
			this.inputsGeneratorService.generateFormControl(this.numberOfQuestions),
		);
	}

	loadAssessmentDetails(id: string): void {
		this.assessmentService.getAssessmentById(id).subscribe((data: Assessment) => {
			this.assessment = data;
			this.assessment.questions.forEach(() => this.addQuestion());
			this.formGroup.patchValue(this.assessmentService.generateAssessmentPayload(data));
		});
	}

	goBack(): void {
		this.location.back();
	}

	onSubmit(): void {
		this.isFormSubmitted = true;
		if (this.formGroup.valid && this.validateForm()) {
			const payload = {
				...this.formGroup.value,
				questions: this.formGroup.value.questions.map((question: any, index: number) => {
					return {
						...question,
						input_definition: this.inputBuilderService.formatPayLoad(
							this.questions.controls[index] as FormGroup,
							{
								key: 'answer',
								label: '',
								type: '',
							},
						),
					};
				}),
			};
			this.isLoading = true;
			if (this.assessmentId) {
				const subscription = this.assessmentService.update(this.assessmentId, payload).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('assessment_builder.assessment.updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.goBack();
					},
					() => {
						this.isLoading = false;
					},
				);
				this.subscriptions.push(subscription);
			} else {
				this.assessmentService.create(payload).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('assessment_builder.assessment.added_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.goBack();
					},
					() => {
						this.isLoading = false;
					},
				);
			}
		}
	}

	validateForm(): boolean {
		const errors = [];
		if (parseFloat(this.formGroup.value.pass_score) > parseFloat(this.formGroup.value.score)) {
			errors.push(this.translateService.instant('assessment_builder.assessment.pass_score_must_be_less_score'));
		}
		if (!this.validateScores()) {
			errors.push(this.translateService.instant('assessment_builder.assessment.score_not_match_questions_score'));
		}
		if (!this.validateTimes()) {
			errors.push(this.translateService.instant('assessment_builder.assessment.time_not_match_questions_time'));
		}
		const questionWithNoAnswers = this.formGroup.value.questions.find(
			(question: any) => !question.inputValues || question.inputValues.length === 0,
		);
		if (questionWithNoAnswers) {
			errors.push(this.translateService.instant('assessment_builder.assessment.some_questions_have_no_answers'));
		} else {
			const answersWithoutCorrect = this.formGroup.value.questions.find((question: any) =>
				question.inputValues.every((answer: any) => !answer.withCheckbox),
			);
			if (answersWithoutCorrect) {
				errors.push(
					this.translateService.instant(
						'assessment_builder.assessment.some_questions_have_no_correct_answers',
					),
				);
			}
		}

		if (errors.length) {
			errors.forEach((error: string, index: number) => {
				if (index < 3) {
					this.toastService.show(error, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				}
			});
		}

		return !errors.length;
	}

	addQuestion(): void {
		const questionForm = this.fb.group({});
		this.questions.push(questionForm);
	}

	removeQuestion(index?: number): void {
		if (this.questions.length > 1) {
			this.formGroup.patchValue({
				[this.numberOfQuestions.key]: this.questions.length,
			});
			const modalReference = this.modalService.open(ModalComponent, {
				ariaLabelledBy: 'modal-basic-title',
				centered: true,
			});
			modalReference.componentInstance.header = this.translateService.instant(
				'assessment_builder.delete_question_confirmation_title',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'assessment_builder.delete_question_confirmation_body',
			);
			modalReference.result
				.then(() => {
					if (index === undefined) {
						index = this.questions.length - 1;
					}
					this.questions.removeAt(index);
					this.assessment.questions?.splice(index, 1);
					this.formGroup.patchValue({
						[this.numberOfQuestions.key]: this.questions.length,
					});
				})
				.catch(() => {});
		}
	}

	validateScores(): boolean {
		const mainScore = Number.parseFloat(this.formGroup.value.score);
		const sum = this.formGroup.value.questions
			?.map((question: AssessmentQuestion) => parseFloat(question.weight + ''))
			.reduce((a: number, b: number) => a + b, 0);
		if (sum === mainScore) {
			return true;
		}
		return false;
	}

	validateTimes(): boolean {
		const mainTime = Number.parseFloat(this.formGroup.value.time);
		const questionsTime: number[] = this.formGroup.value.questions.map((question: any) =>
			Number.parseFloat(question.time),
		);
		const sum = questionsTime.reduce((previousTime: number, currentTime: number) => previousTime + currentTime, 0);
		if (sum === mainTime) {
			return true;
		}
		return false;
	}

	ngOnDestroy(): void {
		this.subscriptions.forEach((sub: Subscription) => sub.unsubscribe());
	}
}
