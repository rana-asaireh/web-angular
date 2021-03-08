import { FilterStatusOptions } from './dropdown-values.model';

export interface Language {
	name?: string;
	job_post?: string;
	job_seeker?: string;
	_id?: string;
}

export interface JobSeekerLanguage {
	_id?: string;
	name: string;
	level: string;
}

export interface LanguagesList {
	docs?: Language[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
}

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
}
