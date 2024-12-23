import { Component, Input, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BarChartService } from './bar-chart.service';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
	selector: 'hyr-bar-chart',
	templateUrl: './bar-chart.component.html',
	styleUrls: ['./bar-chart.component.scss'],
})
export class BarChartComponent implements OnInit {
	@Input() chartDataset: ChartData = { labels: [], datasets: [] };
	@Input() isHorizontal = false;
	barChartLegend = true;
	barChartOptions: ChartOptions = {
		responsive: false,
		layout: {
			padding: 20,
		},
		plugins: {
			datalabels: {
				color: 'red',
				anchor: 'end',
				clamp: true,
			},
		},
	};
	barChartPlugins = [ChartDataLabels];

	constructor(private barChartService: BarChartService) {}

	ngOnInit(): void {
		if (this.isHorizontal) {
			this.barChartOptions = this.barChartService.getHorizontalBarChartOptions();
		}
	}
}
