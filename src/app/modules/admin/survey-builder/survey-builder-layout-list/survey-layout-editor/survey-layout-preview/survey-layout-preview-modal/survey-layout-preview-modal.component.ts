import { Component, Input } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { print } from '@shared/utilities/print';
import { FormGroup } from '@angular/forms';
import { Category, EvaluationContentToBeViewed, RecommendationOption } from '@shared/models/evaluation-forms.model';
import { SurveyMarkingCriterion } from '@shared/models/survey.model';
@Component({
	selector: 'hyr-survey-layout-preview-modal',
	templateUrl: './survey-layout-preview-modal.component.html',
	styleUrls: ['./survey-layout-preview-modal.component.scss'],
})
export class SurveyLayoutPreviewModalComponent {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() content = '';
	@Input() markingCriteria: SurveyMarkingCriterion[] = [];
	@Input() recommendationOptions: RecommendationOption[] = [];
	@Input() surveyName = '';
	@Input() interviewId = '';
	@Input() themeContent = '';
	@Input() surveyId = '';
	@Input() layoutVariables: { [key: string]: string } = {};
	@Input() contentToBeViewed?: EvaluationContentToBeViewed;
	modalSchema: ModalWrapper = { submitLabel: 'others.print', title: 'settings.survey.survey_form' };

	constructor() {}

	print(): void {
		print({ areaIdName: 'survey' });
	}
}
