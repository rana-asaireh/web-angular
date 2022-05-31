import { PaginatedResponse } from './paginated.model';

export interface SurveyLayout {
	name: string;
	content: string;
	active: boolean;
	variables: string[];
}

export interface SurveyLayoutGetModel extends SurveyLayout {
	_id: string;
	deleted: boolean;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}

export interface SurveyLayoutList extends PaginatedResponse {
	docs: SurveyLayoutGetModel[];
}
