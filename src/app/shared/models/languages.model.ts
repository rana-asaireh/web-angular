import { FilterStatusOptions } from './dropdown-values.model';
import { Translations } from './job-post.model';

export interface Language {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	type?: string;
	created_at?: string;
	updated_at?: string;
	order?: number;
	translations: Translations;
}

export interface JobSeekerLanguage {
	_id?: string;
	name: string;
	level: string;
}

export interface LanguagesList {
	docs: Language[];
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
}
