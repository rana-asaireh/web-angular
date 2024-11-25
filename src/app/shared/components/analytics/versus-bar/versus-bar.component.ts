import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-versus-bar',
	templateUrl: './versus-bar.component.html',
	styleUrls: ['./versus-bar.component.scss'],
})
export class VersusBarComponent implements OnChanges {
	@Input() dataList!: any[];
	@Input() withH50 = false;
	@Input() chartProperties!: {
		firstChartKey?: string;
		secondChartKey?: string;
		firstChartDescription?: string;
		secondChartDescription?: string;
		firstChartMax: number;
		secondChartMax?: number;
	};
	rational = 0;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.chartProperties?.currentValue) {
			this.rational = this.getRational();
		}
	}

	getHeight(value: number): number {
		return Math.ceil((value / this.rational) * 100);
	}
	getRational(): number {
		if (
			this.chartProperties?.firstChartMax &&
			this.chartProperties?.secondChartMax &&
			this.chartProperties?.firstChartMax > this.chartProperties?.secondChartMax
		) {
			return this.chartProperties.firstChartMax;
		}
		return this.chartProperties.secondChartMax || this.chartProperties.firstChartMax;
	}
}
