import { Component, Input } from '@angular/core';
import { GradientBarComponentDataType } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent {
	@Input() data!: GradientBarComponentDataType;

	@Input() title = '';

	getWidth(width: number): number {
		return (width / this.data.doc_count) * 100;
	}

	background = {
		male: () => 'bg-purple-100',
		female: () => 'bg-danger-100',
		not_specified: () => 'bg-purple-30',
	};
}
