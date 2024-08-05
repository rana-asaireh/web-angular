import { CreatedBy } from './hiring-offer.model';
import { PaginatedResponse } from './paginated.model';

export interface SurveyLayout {
	name: string;
	content: string;
	active: boolean;
	variables: string[];
}

export interface SurveyLayoutResponse extends PaginatedResponse {
	docs: SurveyLayout[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface SurveyLayoutGetModel extends SurveyLayout {
	_id: string;
	deleted: boolean;
	created_at: Date;
	updated_at: Date;
	__v: number;
	created_by?: CreatedBy;
}

export interface SurveyLayoutList extends PaginatedResponse {
	docs: SurveyLayoutGetModel[];
}
