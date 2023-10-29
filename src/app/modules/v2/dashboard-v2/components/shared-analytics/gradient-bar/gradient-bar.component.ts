import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent implements OnInit {
	@Input() data!: {
		doc_count: number;
		active_jobs_ageing: {
			buckets: {
				key: string;
				from: number;
				to: number;
				doc_count: number;
			}[];
		};
	};
	constructor() {}

	ngOnInit(): void {}

	getWidth(width: number): number {
		return (width / this.data.doc_count) * 100;
	}
}
