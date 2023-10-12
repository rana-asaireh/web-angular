import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent implements OnInit {
	@Input() data = {
		doc_count: 131,
		active_jobs_ageing: {
			buckets: [
				{
					key: '0-10',
					from: 0,
					to: 10,
					doc_count: 56,
				},
				{
					key: '11-20',
					from: 11,
					to: 20,
					doc_count: 50,
				},
				{
					key: '21-30',
					from: 21,
					to: 30,
					doc_count: 20,
				},
				{
					key: '+30',
					from: 31,
					doc_count: 5,
				},
			],
		},
	};
	constructor() {}

	ngOnInit(): void {}

	getWidth(width: number): number {
		return (width / this.data.doc_count) * 100;
	}
}
