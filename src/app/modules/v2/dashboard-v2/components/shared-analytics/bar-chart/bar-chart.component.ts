import { Component, Input, OnInit } from '@angular/core';
import { Chart, ChartData, ChartOptions } from 'chart.js';
import { BarChartService } from './bar-chart.service';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ThemeService } from '@settings/theme/theme.service';

@Component({
	selector: 'hyr-bar-chart',
	templateUrl: './bar-chart.component.html',
	styleUrls: ['./bar-chart.component.scss'],
})
export class BarChartComponent implements OnInit {
	@Input() chartDataset: ChartData = { labels: [], datasets: [] };
	@Input() isHorizontal = false;
	barChartLegend = false;
	barChartOptions: ChartOptions = {
		responsive: true,
		plugins: {
			datalabels: {
				anchor: 'end',
				align: 'end',
				clamp: true,
				textAlign: 'center',
				font: {
					weight: 'bold',
				},
			},
		},
		layout: {
			padding: {
				top: 20,
			},
		},
		scales: {
			x: {
				display: true,
			},
		},
	};

	constructor(private barChartService: BarChartService, private themeService: ThemeService) {}

	registerPluginsAndAddPrimaryColorToChart() {
		Chart.register(ChartDataLabels);
		const { primary_color, secondary_color } = this.themeService.getSystemColors();
		Chart.defaults.datasets.bar.backgroundColor = primary_color;
		Chart.defaults.datasets.bar.hoverBackgroundColor = secondary_color;
	}

	ngOnInit(): void {
		this.registerPluginsAndAddPrimaryColorToChart();
		if (this.isHorizontal) {
			this.barChartOptions = this.barChartService.getHorizontalBarChartOptions();
		}
	}
}
