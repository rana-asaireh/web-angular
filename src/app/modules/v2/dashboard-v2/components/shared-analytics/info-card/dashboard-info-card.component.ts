import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-dashboard-info-card',
	templateUrl: './dashboard-info-card.component.html',
	styleUrls: ['./dashboard-info-card.component.scss'],
})
export class DashBoardInfoCardComponent {
	@Input() info?: { count: number; description: string; background?: string; countTextColor?: string };
	constructor() {}
}
