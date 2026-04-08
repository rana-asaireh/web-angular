import { Component, Input } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-interview-counter',
	templateUrl: './interview-list-summary.component.html',
})
export class InterviewCounterComponent {
	@Input() count = 0;
	@Input() titleKey = '';
	@Input() currentLanguage = '';
	LANGUAGE = LANGUAGE;
}
