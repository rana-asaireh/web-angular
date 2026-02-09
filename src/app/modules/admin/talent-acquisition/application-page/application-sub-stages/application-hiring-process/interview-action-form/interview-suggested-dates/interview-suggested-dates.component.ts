import { Component, Input } from '@angular/core';
import { INTERVIEW_CHANNEL } from '@shared/constants/stages';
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
	interviewTranslationKeys = {
		[INTERVIEW_CHANNEL.FACE_TO_FACE]: 'talent_acquisition.interview_channel.face_to_face_interview',
		[INTERVIEW_CHANNEL.ONLINE]: 'talent_acquisition.interview_channel.online_interview',
		[INTERVIEW_CHANNEL.TELEPHONIC]: 'talent_acquisition.interview_channel.telephonic',
	};
	interviewTypeIcons = {
		[INTERVIEW_CHANNEL.FACE_TO_FACE]: 'ri-map-pin-fill',
		[INTERVIEW_CHANNEL.ONLINE]: 'ri-mac-fill',
		[INTERVIEW_CHANNEL.TELEPHONIC]: 'ri-phone-fill',
	};

	constructor(public timeZoneService: TimezonesService) {}

	translateTimeZone(timeZone: string | undefined): string {
		return this.timeZoneService.translateTimeZone(timeZone);
	}
}
