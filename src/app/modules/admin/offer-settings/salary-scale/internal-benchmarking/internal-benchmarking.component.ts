import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-internal-benchmarking',
	templateUrl: './internal-benchmarking.component.html',
	styleUrls: ['./internal-benchmarking.component.scss'],
})
export class InternalBenchmarkingComponent implements OnInit {
	constructor() {}

	ngOnInit(): void {}

	importExcelFile(): void {
		console.log('here');
	}

	fileUpdated(data: any): void {
		console.log(data);
	}
}
