import { Component, Input, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BarChartService } from './bar-chart.service';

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
	};

	constructor(private barChartService: BarChartService) {}

	ngOnInit(): void {
		if (this.isHorizontal) {
			this.barChartOptions = this.barChartService.getHorizontalBarChartOptions();
		}
	}
}
