import { PaginatedResponse } from './paginated.model';

export interface SurveyTheme {
	_id: string;
	name: string;
	content: string;
	active: boolean;
	deleted: boolean;
}

export interface SurveyThemeList extends PaginatedResponse {
	docs: SurveyTheme[];
}

export interface ThemeVariables {
	isRadio: boolean;
}
