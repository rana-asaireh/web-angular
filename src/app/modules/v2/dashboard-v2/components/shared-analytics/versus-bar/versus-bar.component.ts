import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-versus-bar',
	templateUrl: './versus-bar.component.html',
	styleUrls: ['./versus-bar.component.scss'],
})
export class VersusBarComponent {
	@Input() dataList!: any[];
	@Input() chartProperties!: {
		firstChartKey?: string;
		secondChartKey?: string;
		firstChartDescription?: string;
		secondChartDescription?: string;
	};
	@Input() rational = 0;

	constructor() {}

	getHeight(value: number): number {
		return Math.ceil((value / this.rational) * 100);
	}
}
