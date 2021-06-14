import { Component, Input, OnInit } from '@angular/core';
import { AnalysisItem } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-stairs-chart',
	templateUrl: './stairs-chart.component.html',
	styleUrls: ['./stairs-chart.component.scss'],
})
export class StairsChartComponent implements OnInit {
	constructor() {}

	@Input() analysisItem: AnalysisItem = { name: '', percentage: undefined, values: [] };

	ngOnInit(): void {}
}
