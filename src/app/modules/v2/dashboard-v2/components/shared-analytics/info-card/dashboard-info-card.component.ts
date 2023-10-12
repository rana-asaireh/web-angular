import { Component, Input, ContentChild, TemplateRef } from '@angular/core';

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
	constructor() {}
}
