import { Component, Input } from '@angular/core';
import { ChartData } from '@shared/models/chart-model';

@Component({
	selector: 'hyr-donut-chart',
	templateUrl: './donut-chart.component.html',
	styleUrls: ['./donut-chart.component.scss'],
})
export class DonutChartComponent {
	@Input() donutChartData: ChartData[] = [];
	@Input() label = '';
	totalValue = 0;
	//TODO: this is dummy data, should be removed after integration
	doughnutChartDatasets = [{ data: [50, 50, 50, 50], backgroundColor: ['#075169', '#075169', '#075161'] }];
	doughnutChartOptions = {
		responsive: false,
	};
}
