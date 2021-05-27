import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-chart-unit',
	templateUrl: './chart-unit.component.html',
	styleUrls: ['./chart-unit.component.scss'],
})
export class ChartUnitComponent implements OnInit {
	@Input() node: any;
	@Output() deleteNode = new EventEmitter();
	@Output() updateNode = new EventEmitter();
	constructor() {}

	ngOnInit(): void {}
}
