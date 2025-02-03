import { Component, Input, ContentChild, TemplateRef } from '@angular/core';
import { NUMBER_ROUND_1_DIGITS, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-analytics-info-card',
	templateUrl: './analytics-info-card.component.html',
	styleUrls: ['./analytics-info-card.component.scss'],
})
export class AnalyticsInfoCardComponent {
	@Input() info?: {
		count?: number;
		description: string;
		background?: string;
		countTextColor?: string;
		postfix?: string;
		rounded?: boolean;
		withH100?: boolean;
		alignItems?: 'align-items-center';
		padding?: string;
	};
	@Input() isCentered = false;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	checkIfNumber(value: unknown): boolean {
		return typeof value === 'number';
	}
}
