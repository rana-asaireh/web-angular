import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-chart-unit',
	templateUrl: './chart-unit.component.html',
	styleUrls: ['./chart-unit.component.scss'],
})
export class ChartUnitComponent implements OnInit {
	@Input() node: any;

	constructor() {}

	ngOnInit(): void {}
}
