import { Component, Input, OnInit } from '@angular/core';
import { ChartDataset } from 'chart.js';
import { ThemeService } from '@settings/theme/theme.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { NUMBER_ROUND_1_DIGITS, NUMBER_ROUND_3_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-donut-chart',
	templateUrl: './donut-chart.component.html',
	styleUrls: ['./donut-chart.component.scss'],
})
export class DonutChartComponent implements OnInit {
	@Input() donutChartData: ChartDataset<'doughnut'>[] = [];
	@Input() totalNumber?: number = 0;
	@Input() labels: string[] = [];
	primaryColor = '';
	currentLang = LANGUAGE.EN;
	LANGUAGE = LANGUAGE;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	NUMBER_ROUND_3_DIGITS = NUMBER_ROUND_3_DIGITS;
	constructor(private themeService: ThemeService, private currentUserService: CurrentUserService) {}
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

	ngOnInit(): void {
		this.getSystemColorsAndCurrentLanguage();
	}

	private getSystemColorsAndCurrentLanguage() {
		const { primary_color } = this.themeService.getSystemColors();
		this.primaryColor = primary_color;
		this.currentLang = this.currentUserService.getCurrentLanguage();
	}
}
