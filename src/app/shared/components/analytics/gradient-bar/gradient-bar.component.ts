import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent {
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

	@Input() title = '';

	getWidth(width: number): number {
		return (width / this.data.doc_count) * 100;
	}

	background = {
		male: () => 'bg-purple-100',
		female: () => 'bg-danger-100',
		others: () => 'bg-purple-30',
	};
}
