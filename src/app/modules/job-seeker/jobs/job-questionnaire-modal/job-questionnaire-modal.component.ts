import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-job-questionnaire-modal',
	templateUrl: './job-questionnaire-modal.component.html',
	styleUrls: ['./job-questionnaire-modal.component.scss'],
})
export class JobQuestionnaireModalComponent {
	@Input() questionnaires!: JobQuestionsGroup[];
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'settings.job_questions.questionnaire_form_v1',
		submitLabel: 'others.submit',
		isHeaderWithBorder: true,
		withPadding: false,
	};

	constructor(public activeModal: NgbActiveModal) {}

	submitQuestionnaire(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		const formValue = this.formGroup.value;
		const questionnaires = this.questionnaires?.map(({ name, _id, questions }) => ({
			_id,
			name,
			questions: questions?.map(question => {
				const value = formValue?.[question.label];
				if (value) {
					question.answer = typeof value === 'string' ? [value] : value;
					question.comment = formValue[question.label + '_comment'] || '';
				}
				return question;
			}),
		}));

		this.activeModal.close(questionnaires);
	}
}
