import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-info-with-icon',
	templateUrl: './info-with-icon.component.html',
	styleUrls: ['./info-with-icon.component.scss'],
})
export class InfoWithIconComponent {
	//TODO:: Add support for this component on integration
	@Input() info?: {
		count: number;
		description: string;
		icon: string;
		backgroundClass: string;
		textColor: string;
		isLargeContainer?: boolean;
	};
}
