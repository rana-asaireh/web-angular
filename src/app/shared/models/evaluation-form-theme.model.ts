import { PaginatedResponse } from './paginated.model';

export interface EvaluationFormTheme {
	_id: string;
	name: string;
	content: string;
	active: boolean;
	deleted: boolean;
}

export interface EvaluationFormThemeList extends PaginatedResponse {
	docs: EvaluationFormTheme[];
}

export interface ThemeVariables {
	isRadio: boolean;
}
