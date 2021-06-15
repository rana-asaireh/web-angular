import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnInit {
	@Input() analysisItem: any;
	@Input() title = '';

	constructor() {}

	ngOnInit(): void {}
}
