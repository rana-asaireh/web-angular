import { Injectable } from '@angular/core';
import { ChartOptions } from 'chart.js';

@Injectable({
	providedIn: 'root',
})
export class BarChartService {
	getHorizontalBarChartOptions(): ChartOptions {
		return {
			responsive: true,
			indexAxis: 'y',
			scales: {
				x: {
					beginAtZero: true,
				},
			},
			plugins: {
				legend: {
					display: false,
					position: 'top',
				},
			},
		};
	}
}
