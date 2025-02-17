import { Component, Input } from '@angular/core';
import { GradientBarComponentDataType } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent {
	@Input() titles: string[] = [];
	@Input() gradientBarData!: GradientBarComponentDataType[];
	@Input() providedTranslationLegendKey?: string;

	getWidth({ currentItemCount, docCount }: { currentItemCount: number; docCount: number }): number {
		return (currentItemCount / docCount) * 100;
	}
}
