import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
import { JobQuestionsService } from '../../../admin/job-questions-builder/service/job-questions.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-job-questionnaire-modal',
	templateUrl: './job-questionnaire-modal.component.html',
	styleUrls: ['./job-questionnaire-modal.component.scss'],
})
export class JobQuestionnaireModalComponent implements OnInit {
	@Input() questionnaireId = '';
	inputData: DynamicInput | undefined;
	formGroup: FormGroup = new FormGroup({});
	questionsList: DynamicInput[] = [];
	questionnaireData: JobQuestionsGroup | undefined;
	modalSchema: ModalWrapper = {
		title: 'settings.job_questions.questionnaire_form',
		submitLabel: 'others.submit',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(public activeModal: NgbActiveModal, private jobQuestionsService: JobQuestionsService) {}

	ngOnInit(): void {
		this.getJobQuestionGroupDetails();
	}

	getJobQuestionGroupDetails(): void {
		this.jobQuestionsService.getItem(this.questionnaireId).subscribe((data: JobQuestionsGroup) => {
			this.questionnaireData = data;
			data?.questions.forEach((question: DynamicInput) => {
				this.questionsList.push(question);
			});
		});
	}

	submitQuestionnaire(): void {
		const questions: DynamicInput[] = [];
		this.formGroup.markAllAsTouched();

		// add answers to questions schema
		this.questionsList.forEach((question: DynamicInput) => {
			for (const [key, value] of Object.entries(this.formGroup.value as any)) {
				if (question.label === key) {
					if (value) {
						question.answer = typeof value === 'string' ? ([value] as string[]) : (value as string[]);
						if (this.formGroup.value[key + '_comment']) {
							question.comment = this.formGroup.value[key + '_comment'];
						}
					}
				}
			}

			questions.push(question);
		});

		if (this.formGroup.valid && this.questionnaireData) {
			this.questionnaireData.questions = questions;
			this.activeModal.close(this.questionnaireData);
		}
	}
}
