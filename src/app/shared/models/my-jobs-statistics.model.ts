import { Translation } from './translations.model';

export interface StatisticsItem {
	name: string;
	size: number;
	background: string;
	color: string;
}

export interface TranslatedStatisticsItem extends StatisticsItem {
	translations?: Translation;
}

export interface CardStylesObject {
	background: string;
	color: string;
}
