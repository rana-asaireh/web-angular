import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-funnel-analytics',
	templateUrl: './funnel-analytics.component.html',
	styleUrls: ['./funnel-analytics.component.scss'],
})
export class FunnelAnalyticsComponent implements OnInit {
	@Input() analysisItem: any;
	@Input() title = '';

	constructor() {}

	ngOnInit(): void {
		this.orderBarsAscending();
	}

	orderBarsAscending(): void {
		this.analysisItem.sort((a: any, b: any) => {
			return b.value - a.value;
		});
		console.log(this.analysisItem);
	}
}
