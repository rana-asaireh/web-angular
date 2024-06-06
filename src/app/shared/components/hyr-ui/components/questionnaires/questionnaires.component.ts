import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';

@Component({
	selector: 'hyr-questionnaires',
	templateUrl: './questionnaires.component.html',
	styleUrls: ['./questionnaires.component.scss'],
})
export class QuestionnairesComponent {
	@Input() questionnaires!: JobQuestionsGroup[];
	@Input() isShowQuestionComment = true;
	@Input() isQuestionDisabled = false;
	@Input() withMaxHeight100VH = false;
	@Input() showAnswerHint = false;
	@Input() formGroup: FormGroup = new FormGroup({});
}
