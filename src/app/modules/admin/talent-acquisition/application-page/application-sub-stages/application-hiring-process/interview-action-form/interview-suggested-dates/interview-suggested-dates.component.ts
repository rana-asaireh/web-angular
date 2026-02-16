import { Component, Input } from '@angular/core';
import { INTERVIEW_TRANSLATION_KEYS, INTERVIEW_TYPE_ICONS } from '@shared/constants/interviews';
import { SuggestedDate } from '@shared/models/interview.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';

@Component({
	selector: 'hyr-interview-suggested-dates',
	templateUrl: './interview-suggested-dates.component.html',
	styleUrls: ['./interview-suggested-dates.component.scss'],
})
export class InterviewSuggestedDatesComponent {
	@Input() title = '';
	@Input() suggestedDates?: SuggestedDate;
	@Input() headerClass = '';
	@Input() suggestedInterviewType? = '';
	@Input() ShowHeader = true;
	interviewTranslationKeys = INTERVIEW_TRANSLATION_KEYS;
	interviewTypeIcons = INTERVIEW_TYPE_ICONS;

	constructor(public timeZoneService: TimezonesService) {}

	translateTimeZone(timeZone: string | undefined): string {
		return this.timeZoneService.translateTimeZone(timeZone);
	}
}
