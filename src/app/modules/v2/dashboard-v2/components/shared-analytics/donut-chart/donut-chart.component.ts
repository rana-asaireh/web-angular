import { Component, Input } from '@angular/core';
import { ChartDataset } from 'chart.js';
import { ThemeService } from '../../../../../admin/settings/theme/theme.service';

@Component({
	selector: 'hyr-donut-chart',
	templateUrl: './donut-chart.component.html',
	styleUrls: ['./donut-chart.component.scss'],
})
export class DonutChartComponent {
	@Input() donutChartData: ChartDataset[] = [];
	@Input() label = '';
	primaryColor;
	constructor(private themeService: ThemeService) {
		const { primary_color } = this.themeService.getSystemColors();
		this.primaryColor = primary_color;
		this.doughnutChartDatasets = [
			{
				data: [20, 50, 50, 50],
				backgroundColor: [
					`${this.primaryColor}20`,
					`${this.primaryColor}30`,
					`${this.primaryColor}40`,
					`${this.primaryColor}50`,
				],
			},
		];
	}
	totalValue = 0;
	//TODO: this is dummy data, should be removed after integration
	doughnutChartDatasets;
	doughnutChartOptions = {
		responsive: false,
		spacing: 10,
		borderRadius: 5,
		cutout: '80%',
		plugins: {
			datalabels: {
				display: false,
			},
		},
	};
}
