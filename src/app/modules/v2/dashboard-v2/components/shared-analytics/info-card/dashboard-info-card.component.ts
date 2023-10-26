import { Component, Input, ContentChild, TemplateRef } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-dashboard-info-card',
	templateUrl: './dashboard-info-card.component.html',
	styleUrls: ['./dashboard-info-card.component.scss'],
})
export class DashBoardInfoCardComponent {
	@Input() info?: {
		count: number;
		description: string;
		background?: string;
		countTextColor?: string;
		postfix?: string;
		rounded?: boolean;
	};
	@Input() isCentered = false;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	constructor() {}
	checkIfNumber(value: unknown): boolean {
		return typeof value === 'number';
	}
}
