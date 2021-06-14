import { Component, Input, OnInit } from '@angular/core';
import { AnalysisItem } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnInit {
	@Input() analysisItem: AnalysisItem = { name: '', percentage: undefined, values: [] };
	@Input() title = '';

	constructor() {}

	ngOnInit(): void {}
}
