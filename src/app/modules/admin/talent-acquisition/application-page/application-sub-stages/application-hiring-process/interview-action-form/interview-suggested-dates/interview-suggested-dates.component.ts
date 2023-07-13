import { Component, Input } from '@angular/core';
import { SuggestedDate } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-interview-suggested-dates',
	templateUrl: './interview-suggested-dates.component.html',
	styleUrls: ['./interview-suggested-dates.component.scss'],
})
export class InterviewSuggestedDatesComponent {
	@Input() title = '';
	@Input() suggestedDates?: SuggestedDate;
	@Input() headerClass = '';
	constructor() {}
}
