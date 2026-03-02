import { Component, Input } from '@angular/core';
import { INTERVIEW_TRANSLATION_KEYS, INTERVIEW_TYPE_ICONS } from '@shared/constants/interviews';

@Component({
	selector: 'hyr-suggested-date-item',
	templateUrl: './suggested-date-item.component.html',
	styleUrls: ['./suggested-date-item.component.scss'],
})
export class SuggestedDateItemComponent {
	@Input() date?: string | Date;
	@Input() timezone?: string;
	@Input() suggestedInterviewType?: string;
	interviewTranslationKeys = INTERVIEW_TRANSLATION_KEYS;
	interviewTypeIcons = INTERVIEW_TYPE_ICONS;
}
