import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { GradientBarComponentDataType } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-gradient-bar',
	templateUrl: './gradient-bar.component.html',
	styleUrls: ['./gradient-bar.component.scss'],
})
export class GradientBarComponent implements OnChanges {
	@Input() titles: string[] = [];
	@Input() gradientBarData!: GradientBarComponentDataType[];
	@Input() providedTranslationLegendKey?: string;
	@Input() background?: string[];
	sum: number[] = [];

	ngOnChanges(changes: SimpleChanges) {
		if (changes.gradientBarData) {
			this.gradientBarData.forEach(barData => {
				if (!barData?.active_jobs_ageing) {
					return;
				}
				this.sum.push(barData.active_jobs_ageing.buckets.reduce((sum, val) => sum + val.doc_count, 0));
			});
		}
	}

	getWidth({ currentItemCount, docCount }: { currentItemCount: number; docCount: number }): number {
		return (currentItemCount / docCount) * 100;
	}

	getBackgroundColor({ index }: { index: number }): string {
		return this.background ? this.background?.[index] : 'bg-primary-' + (index + 1) * 10;
	}
}
