import { Component, Input } from '@angular/core';
import { STAGE_ORDER } from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-cards-with-percentages',
	templateUrl: './cards-with-percentages.component.html',
	styleUrls: ['./cards-with-percentages.component.scss'],
})
export class CardsWithPercentagesComponent {
	@Input() data?: {
		percentage: number;
		order: number;
		translations: { AR: { name: string }; EN: { name: string } };
	}[];
	@Input() currentLang = LANGUAGE.EN;
	STAGE_ORDER = STAGE_ORDER;
	constructor() {}
}
