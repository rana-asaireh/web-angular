import { Component, Input } from '@angular/core';
import { ChartDataset } from 'chart.js';
import { ThemeService } from '../../../../../admin/settings/theme/theme.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-donut-chart',
	templateUrl: './donut-chart.component.html',
	styleUrls: ['./donut-chart.component.scss'],
})
export class DonutChartComponent {
	@Input() donutChartData: ChartDataset<'doughnut'>[] = [];
	@Input() totalNumber?: number = 0;
	@Input() labels: string[] = [];
	primaryColor;
	currentLang = LANGUAGE.EN;
	LANGUAGE = LANGUAGE;
	constructor(private themeService: ThemeService, private currentUserService: CurrentUserService) {
		const { primary_color } = this.themeService.getSystemColors();
		this.primaryColor = primary_color;
		this.currentLang = this.currentUserService.getCurrentLanguage();
	}
	doughnutChartOptions = {
		responsive: false,
		spacing: 10,
		borderRadius: 5,
		cutout: '80%',
		plugins: {
			datalabels: {
				display: false,
			},
		},
	};
	getValuePercentage({ value }: { value: number }): number {
		if (this.totalNumber) {
			return Math.round((value / this.totalNumber) * 100);
		}
		return 0;
	}
}
