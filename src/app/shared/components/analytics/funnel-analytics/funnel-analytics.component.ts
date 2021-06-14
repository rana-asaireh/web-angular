import { Component, Input, OnInit } from '@angular/core';
import { AnalysisItem } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-funnel-analytics',
	templateUrl: './funnel-analytics.component.html',
	styleUrls: ['./funnel-analytics.component.scss'],
})
export class FunnelAnalyticsComponent implements OnInit {
	@Input() analysisItem: AnalysisItem = { name: '', percentage: undefined, values: [] };
	@Input() title = '';

	constructor() {}

	ngOnInit(): void {
		this.orderBarsAscending();
	}

	orderBarsAscending(): void {
		this.analysisItem.values.sort((a: any, b: any) => {
			return b.count ? b.count : b.total_applications - a.count ? a.count : a.total_applications;
		});
	}
}
