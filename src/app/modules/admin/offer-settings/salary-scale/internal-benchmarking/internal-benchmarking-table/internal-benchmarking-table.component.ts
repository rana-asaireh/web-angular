import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-internal-benchmarking-table',
	templateUrl: './internal-benchmarking-table.component.html',
	styleUrls: ['./internal-benchmarking-table.component.scss'],
})
export class InternalBenchmarkingTableComponent implements OnInit {
	@Input() salaryScaleLevels: any[] = [];

	@Input() tableRows: any[] = [];

	constructor() {}

	ngOnInit(): void {}
}
