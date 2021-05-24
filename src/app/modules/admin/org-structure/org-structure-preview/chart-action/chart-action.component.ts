import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
	selector: 'hyr-chart-action',
	templateUrl: './chart-action.component.html',
	styleUrls: ['./chart-action.component.scss'],
})
export class ChartActionComponent implements OnInit {
	@Input() node: any;
	@Output() deleteNode = new EventEmitter();
	@Output() updateNode = new EventEmitter();

	constructor() {}

	ngOnInit(): void {
		console.log(this.node);
	}
}
