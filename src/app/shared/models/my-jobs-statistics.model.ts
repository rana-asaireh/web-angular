import { Translation } from './translations.model';

export interface StatisticsItem {
	name: string;
	size: number;
}

export interface TranslatedStatisticsItem extends StatisticsItem {
	translations?: Translation;
}
