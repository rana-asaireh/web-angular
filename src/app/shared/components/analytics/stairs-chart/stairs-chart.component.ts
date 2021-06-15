import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-stairs-chart',
	templateUrl: './stairs-chart.component.html',
	styleUrls: ['./stairs-chart.component.scss'],
})
export class StairsChartComponent implements OnInit {
	constructor() {}

	@Input() analysisItem: any;

	ngOnInit(): void {}
}
