import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnInit {
	@Input() analysisItem: any;
	@Input() title = '';
	valuesToPopulate: any;
	limit = 5;

	constructor() {}

	ngOnInit(): void {
		this.getLimitedValues();
	}

	getLimitedValues(): void {
		this.valuesToPopulate = this.analysisItem.values.filter((_: any, index: number) => index < this.limit);
	}

	showMore(): void {
		this.limit = this.analysisItem?.values.length;
		this.getLimitedValues();
	}

	showLess(): void {
		this.limit = 5;
		this.getLimitedValues();
	}
}
