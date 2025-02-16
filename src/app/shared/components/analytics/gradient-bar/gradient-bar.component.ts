import { Component, Input } from '@angular/core';
import { GradientBarComponentDataType } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent {
	@Input() titles: string[] = [];
	@Input() data!: GradientBarComponentDataType[];
	@Input() providedTranslationLegendKey?: string;

	getWidth({ width, docCount }: { width: number; docCount: number }): number {
		return (width / docCount) * 100;
	}
}
