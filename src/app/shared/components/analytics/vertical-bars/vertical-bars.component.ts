import { Component, Input, OnInit } from '@angular/core';
import { AnalysisItem } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-vertical-bars',
	templateUrl: './vertical-bars.component.html',
	styleUrls: ['./vertical-bars.component.scss'],
})
export class VerticalBarsComponent implements OnInit {
	@Input() analysisItem: AnalysisItem = { name: '', percentage: undefined, values: [] };
	@Input() showTopActions = true;
	@Input() title = '';

	constructor() {}

	ngOnInit(): void {}
}
