import { Component, Input } from '@angular/core';
import { InterviewerSuggestedDate } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-interviewer-suggested-dates-modal',
	templateUrl: './interviewer-suggested-dates-modal.component.html',
	styleUrls: ['./interviewer-suggested-dates-modal.component.scss'],
})
export class InterviewerSuggestedDatesModalComponent {
	@Input() suggestedDates!: InterviewerSuggestedDate[];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.suggested_dates',
		isSubmitButtonShown: false,
	};
}
