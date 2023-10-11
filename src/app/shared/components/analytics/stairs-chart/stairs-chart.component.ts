import { Component, Input, OnInit } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-stairs-chart',
	templateUrl: './stairs-chart.component.html',
	styleUrls: ['./stairs-chart.component.scss'],
})
export class StairsChartComponent implements OnInit {
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor() {}

	@Input() analysisItem?: {
		values: {
			count: string;
			name: string;
			total_applications?: string;
			percentage?: number;
		}[];
	};

	ngOnInit(): void {}
}
