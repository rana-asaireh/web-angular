import { Component, Input, OnInit } from '@angular/core';
import { InterviewerSuggestedDate, InterviewerSuggestedDatesItem } from '@shared/models/interview.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-interviewer-suggested-dates-modal',
	templateUrl: './interviewer-suggested-dates-modal.component.html',
	styleUrls: ['./interviewer-suggested-dates-modal.component.scss'],
})
export class InterviewerSuggestedDatesModalComponent implements OnInit {
	@Input() interviewerSuggestedDatesItem!: InterviewerSuggestedDatesItem;
	interviewersSuggestedDateMap = new Map<string, InterviewerSuggestedDate[]>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.suggested_dates',
		isSubmitButtonShown: false,
	};

	ngOnInit(): void {
		if (this.interviewerSuggestedDatesItem?.interviewer_group) {
			this.prepareInterviewersSuggestedDate();
		}
	}

	prepareInterviewersSuggestedDate(): void {
		this.interviewerSuggestedDatesItem?.suggested_dates.forEach(suggestedDate => {
			const interiewerId = suggestedDate.interviewer.interviewer._id;
			const currentMapItemValue = this.interviewersSuggestedDateMap.get(
				suggestedDate?.interviewer?.interviewer?._id,
			);
			if (currentMapItemValue) {
				currentMapItemValue.push(suggestedDate);
			} else {
				this.interviewersSuggestedDateMap.set(interiewerId, [suggestedDate]);
			}
		});
	}

	get interviewersSuggestedDateEntries() {
		return Array.from(this.interviewersSuggestedDateMap.entries());
	}
}
