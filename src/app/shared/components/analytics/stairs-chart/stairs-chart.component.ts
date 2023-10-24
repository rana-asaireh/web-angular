import { Component, Input } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-stairs-chart',
	templateUrl: './stairs-chart.component.html',
	styleUrls: ['./stairs-chart.component.scss'],
})
export class StairsChartComponent {
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor() {}

	@Input() analysisItem?: {
		count: string;
		name: string;
		total_applications?: string;
		percentage?: number;
		rejected: number;
		translations: { AR: { name: string }; EN: { name: string } };
		_id: string;
	}[];
}
