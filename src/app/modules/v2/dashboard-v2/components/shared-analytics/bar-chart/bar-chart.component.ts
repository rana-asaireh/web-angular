import { Component, Input } from '@angular/core';
import { ChartData } from '@shared/models/chart-model';

@Component({
	selector: 'hyr-bar-chart',
	templateUrl: './bar-chart.component.html',
	styleUrls: ['./bar-chart.component.scss'],
})
export class BarChartComponent {
	@Input() chartDataset: ChartData = { labels: [], datasets: [] };
	@Input() barChartOptions = {
		responsive: false,
	};
	barChartLegend = true;
	barChartPlugins = [];
}
