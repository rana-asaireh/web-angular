import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

export interface EducationLevel {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	order?: number;
	type?: string;
	created_at?: string;
	updated_at?: string;
	translations?: Translation;
}

export interface EducationLevelsList {
	docs: EducationLevel[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage: number;
}
export interface FilterOptions {
	page?: number;
	name?: string;
	max_order?: string;
	status?: FilterStatusOptions;
}
