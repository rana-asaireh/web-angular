import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { JobQuestionsService } from '../../service/job-questions.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Location } from '@angular/common';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-submit-job-question-group-form',
	templateUrl: './submit-job-question-group-form.component.html',
	styleUrls: ['./submit-job-question-group-form.component.scss'],
})
export class SubmitJobQuestionGroupFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	inputBuilderModalReference: NgbModalRef | null = null;
	questionGroupName: InputBase<string> = new TextBox({
		key: 'questionGroupName',
		label: 'settings.job_questions.job_questionnaire_name',
		placeholder: 'settings.job_questions.job_questionnaire_name',
		validation: {
			required: true,
		},
	});
	questionsList: DynamicInput[] = [];
	action = 'create';
	questionGroupId = '';
	isSubmiting = false;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobQuestionsService: JobQuestionsService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private location: Location,
		private route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.questionGroupId = params.get('id') as string;

			if (this.questionGroupId) {
				this.action = 'update';
				this.getJobQuestionGroupDetails(this.questionGroupId);
			}
		});

		this.formGroup.addControl(
			'questionGroupName',
			this.inputsGenerator.generateFormControl(this.questionGroupName),
		);
	}

	get questionGroupNameControl(): FormControl {
		return this.formGroup.get('questionGroupName') as FormControl;
	}

	getJobQuestionGroupDetails(questionGroupId: string): void {
		this.jobQuestionsService.getItem(questionGroupId).subscribe((data: JobQuestionsGroup) => {
			this.questionGroupNameControl.patchValue(data.name);
			data.questions.forEach((question: DynamicInput) => {
				if (question.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					question.config = {
						...question.config,
						hideTopLabel: false,
					};
				}
				this.questionsList.push(question);
			});
		});
	}

	showQuestionBuilderModal(input: DynamicInput | null = null, index: number = -1): void {
		this.inputBuilderModalReference = this.modalService.open(InputBuilderModalComponent, {
			centered: true,
		});
		this.inputBuilderModalReference.componentInstance.action = input ? 'update' : 'create';

		this.inputBuilderModalReference.componentInstance.availableInputTypes = [
			INPUT_BUILDER_TYPES.TEXT_INPUT,
			INPUT_BUILDER_TYPES.SINGLE_CHOICES,
			INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		];
		this.inputBuilderModalReference.componentInstance.inputData = input;
		this.inputBuilderModalReference.componentInstance.showValidations = true;

		this.inputBuilderModalReference.result.then(
			(question: any) => {
				if (question.value.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					question.value.config = {
						...question.value.config,
						hideTopLabel: false,
					};
				}
				// update question
				if (index >= 0) {
					this.questionsList[index] = question.value;
				} else {
					this.questionsList.push(question.value);
				}
			},
			() => {},
		);
	}

	deleteQuestion(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.job_questions.are_you_sure_want_to_remove_question',
		);

		modal.result
			.then(result => {
				if (result) {
					this.questionsList.splice(index, 1);
					this.toastService.show(
						this.translateService.instant('settings.job_questions.question_deleted_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	submitQuestionsGroup(): void {
		this.isSubmiting = true;
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.action === 'create') {
			this.jobQuestionsService
				.create({ name: this.formGroup.value.questionGroupName, questions: this.questionsList })
				.subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('settings.job_questions.questionnaire_added_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						setTimeout(() => {
							this.isSubmiting = false;
							this.router.navigate(['/admin/job-question-builder']);
						}, REDIRECT_AFTER_TIME);
					},
					() => {
						this.isSubmiting = false;
					},
				);
		} else {
			this.jobQuestionsService
				.update(
					{ name: this.formGroup.value.questionGroupName, questions: this.questionsList },
					this.questionGroupId,
				)
				.subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('settings.job_questions.questionnaire_updated_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						setTimeout(() => {
							this.isSubmiting = false;
							this.router.navigate(['/admin/job-question-builder']);
						}, REDIRECT_AFTER_TIME);
					},
					() => {
						this.isSubmiting = false;
					},
				);
		}
	}

	goBack(): void {
		this.location.back();
	}
}
