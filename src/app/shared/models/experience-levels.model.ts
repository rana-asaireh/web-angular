import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

export interface ExperienceLevel {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post?: string;
	job_seeker?: string;
	order?: number;
	type?: string;
	__v?: number;
	created_at: string;
	updated_at: string;
	experience_from?: number;
	experience_to?: number;
	translations?: Translation;
}

export interface ExperienceLevelsList {
	docs: ExperienceLevel[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	prevPage?: any;
	nextPage: number;
}
export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
	limit?: number;
}
