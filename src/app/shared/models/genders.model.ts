import { Translation } from '@shared/models/translations.model';

export interface Gender {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	type?: string;
	created_at?: string;
	updated_at?: string;
	order?: number;
	translations: Translation;
}

export interface GendersList {
	docs: Gender[];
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
	status?: string;
}

export interface BaseUnit {
	name?: string;
	translations?: Translation;
}
