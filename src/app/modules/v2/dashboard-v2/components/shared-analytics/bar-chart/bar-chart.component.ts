import { Component, Input } from '@angular/core';
import { ChartData } from '@shared/models/donut-chart';

@Component({
	selector: 'hyr-bar-chart',
	templateUrl: './bar-chart.component.html',
	styleUrls: ['./bar-chart.component.scss'],
})
export class BarChartComponent {
	@Input() chartDataset: ChartData = { labels: [], datasets: [] };
	public barChartData = {
		labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012', '2006', '2007', '2008', '2009', '2010'],
		datasets: [
			{
				data: [65, 59, 80, 81, 56, 55, 40, 65, 59, 80, 81, 56],
				label: 'Series A',
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
			},
			{
				data: [28, 48, 40, 19, 86, 27, 90, 65, 59, 80, 81, 56],
				label: 'Series B',
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
			},
		],
	};

	public barChartOptions = {
		responsive: false,
	};
	public barChartLegend = true;
	public barChartPlugins = [];
}
