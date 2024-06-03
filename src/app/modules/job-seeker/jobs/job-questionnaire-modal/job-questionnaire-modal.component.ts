import { Component, Input } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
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
		title: 'settings.job_questions.questionnaire_form',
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
		const questionnaires: { _id: string; name: string; questions: DynamicInput[] }[] = [];
		const formValue = this.formGroup.value;
		this.questionnaires.forEach(({ questions, _id, name }, index) => {
			questionnaires.push({ _id, name, questions: [] });
			questions.forEach((question: DynamicInput) => {
				const value = formValue?.[question.label];
				if (value) {
					question.answer = typeof value === 'string' ? [value] : value;
					if (this.formGroup.value[question.label + '_comment']) {
						question.comment = this.formGroup.value[question.label + '_comment'];
					}
				}
				questionnaires[index].questions.push(question);
			});
		});

		if (this.questionnaires) {
			this.activeModal.close(questionnaires);
		}
	}
}
