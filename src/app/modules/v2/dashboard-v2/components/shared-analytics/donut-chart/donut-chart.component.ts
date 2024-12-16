import { Component, Input } from '@angular/core';
import { ChartData, ChartSegmentItem } from '@shared/models/donut-chart';

@Component({
	selector: 'hyr-donut-chart',
	templateUrl: './donut-chart.component.html',
	styleUrls: ['./donut-chart.component.scss'],
})
export class DonutChartComponent {
	@Input() donutChartData: ChartData[] = [];
	@Input() label = '';
	totalValue = 0;
	chartSegments: ChartSegmentItem[] = [];

	public doughnutChartDatasets = [{ data: [50, 50, 50, 50], backgroundColor: ['#075169', '#075169', '#075161'] }];
	public doughnutChartOptions = {
		responsive: false,
	};
}
