import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-gradient-gender-bar',
	templateUrl: './gradient-gender-bar.component.html',
	styleUrls: ['./gradient-gender-bar.component.scss'],
})
export class GradientGenderBarComponent {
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

	getWidth({ value }: { value: number }): number {
		return (value / this.data.doc_count) * 100;
	}
}
