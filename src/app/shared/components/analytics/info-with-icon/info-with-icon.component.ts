import { Component, Input } from '@angular/core';
import { JOB_SOURCING } from '@shared/constants/general';

@Component({
	selector: 'hyr-info-with-icon',
	templateUrl: './info-with-icon.component.html',
	styleUrls: ['./info-with-icon.component.scss'],
})
export class InfoWithIconComponent {
	@Input() info?: {
		count: number;
		description: string;
		icon: string;
		backgroundClass: string;
		textColor: string;
		sectionName?: string;
	};
	JOB_SOURCING = JOB_SOURCING;
	constructor() {}
}
