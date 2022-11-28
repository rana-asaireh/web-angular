import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from './translations.model';
export interface Skill {
	name?: string;
	_id?: string;
	level: string;
	job_post?: string;
	job_seeker?: string;
	translations: Translation;
}
export interface SkillsList {
	docs?: Skill[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
	nextPage: number;
}

export interface FilterOptions {
	page?: number;
	name?: string;
	startWith?: string;
	status?: FilterStatusOptions;
}

export interface JobSeekerSkill {
	_id?: string;
	name: string;
	level: string;
}
