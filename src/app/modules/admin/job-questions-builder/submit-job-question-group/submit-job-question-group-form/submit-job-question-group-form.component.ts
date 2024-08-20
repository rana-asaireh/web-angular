import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobQuestionsService } from '../../service/job-questions.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';

@Component({
	selector: 'hyr-submit-job-question-group-form',
	templateUrl: './submit-job-question-group-form.component.html',
	styleUrls: ['./submit-job-question-group-form.component.scss'],
})
export class SubmitJobQuestionGroupFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	inputBuilderModalReference: NgbModalRef | null = null;
	questionsList: DynamicInput[] = [];
	action = 'create';
	questionGroupId = '';
	isSubmiting = false;
	questionGroupName: InputBase<string> = new TextBox({
		key: 'questionGroupName',
		label: 'settings.job_questions.name_v1',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
	});
	numberOfQuestions: InputBase<number> = new InputBase({
		key: 'numberOfQuestions',
		label: '',
		config: {
			isDisabled: true,
			min: 1,
		},
		value: 1,
	});
	availableInputTypes = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
	];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobQuestionsService: JobQuestionsService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private router: Router,
		private fb: FormBuilder,
		private inputBuilderService: InputBuilderService,
	) {
		this.formGroup = this.fb.group({ questions: this.fb.array([]) });
	}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.questionGroupId = params.get('id') as string;

			if (this.questionGroupId) {
				this.action = 'update';
				this.getJobQuestionGroupDetails(this.questionGroupId);
			} else {
				this.addQuestion();
			}
		});

		this.formGroup.addControl(
			'questionGroupName',
			this.inputsGenerator.generateFormControl(this.questionGroupName),
		);
		this.formGroup.addControl(
			this.numberOfQuestions.key,
			this.inputsGenerator.generateFormControl(this.numberOfQuestions),
		);
	}

	get questionGroupNameControl(): FormControl {
		return this.formGroup.get('questionGroupName') as FormControl;
	}

	getJobQuestionGroupDetails(questionGroupId: string): void {
		this.jobQuestionsService.getItem(questionGroupId).subscribe(({ questions, name }: JobQuestionsGroup) => {
			questions.forEach(question => {
				if (question.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					question.config = {
						...question.config,
						hideTopLabel: false,
					};
				}
				this.addQuestion();
			});
			this.formGroup.patchValue({ questionGroupName: name, numberOfQuestions: questions.length, questions });
			this.questionsList = questions;
		});
	}

	onSubmitQuestionsSuccess({ toastMessage }: { toastMessage: string }): void {
		this.toastService.show(this.translateService.instant(toastMessage), {
			classname: 'bg-success text-light',
		});
		setTimeout(() => {
			this.isSubmiting = false;
			this.router.navigate(['/admin/job-question-builder']);
		}, REDIRECT_AFTER_TIME);
	}

	submitQuestionsGroup(): void {
		this.isSubmiting = true;
		scrollToFirstInvalidControl();
		const formGroupValue = this.formGroup.value;
		const formattedQuestions = formGroupValue.questions.map((question: DynamicInput, index: number) => {
			const formattedQuestion = this.inputBuilderService.formatPayLoad(this.getFormGroup(index), question);
			return {
				...formattedQuestion,
				config: {
					...formattedQuestion.config,
					...(formattedQuestion.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES && { hideTopLabel: false }),
				},
			};
		});
		if (this.action === 'create') {
			this.jobQuestionsService
				.create({ name: formGroupValue.questionGroupName, questions: formattedQuestions })
				.subscribe(
					() => {
						this.onSubmitQuestionsSuccess({
							toastMessage: 'settings.job_questions.questionnaire_added_successfully',
						});
					},
					() => {
						this.isSubmiting = false;
					},
				);
		} else {
			this.jobQuestionsService
				.update({ name: formGroupValue.questionGroupName, questions: formattedQuestions }, this.questionGroupId)
				.subscribe(
					() => {
						this.onSubmitQuestionsSuccess({
							toastMessage: 'settings.job_questions.questionnaire_updated_successfully',
						});
					},
					() => {
						this.isSubmiting = false;
					},
				);
		}
	}

	get questions(): FormArray {
		return this.formGroup.controls.questions as FormArray;
	}

	addQuestion(): void {
		const questionForm = this.fb.group({});
		this.questions.push(questionForm);
	}

	getFormGroup(index: number): FormGroup {
		return this.questions.at(index) as FormGroup;
	}

	removeQuestion(index?: number): void {
		this.formGroup.patchValue({
			[this.numberOfQuestions.key]: this.questions.length,
		});
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.job_questions.are_you_sure_want_to_remove_question',
		);
		modalReference.result
			.then(() => {
				this.questions.removeAt(index ?? this.questions.length - 1);
				this.formGroup.patchValue({
					[this.numberOfQuestions.key]: this.questions.length,
				});
			})
			.catch(() => {});
	}
}
