import { Component, Input } from '@angular/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-stairs-chart',
	templateUrl: './stairs-chart.component.html',
	styleUrls: ['./stairs-chart.component.scss'],
})
export class StairsChartComponent {
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	constructor(private currentUserService: CurrentUserService) {}
	currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();

	@Input() analysisItem?: {
		count: string;
		name: string;
		total_applications?: string;
		percentage?: number;
		rejected: number;
		translations: { AR: { name: string }; EN: { name: string } };
		_id: string;
	}[];
}
