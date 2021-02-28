import { FilterStatusOptions } from './dropdown-values.model';

export interface Skill {
	job_seeker: string;
	_id: string;
	job_seeker: string;
}
export interface SkillsList {
	docs?: Skill[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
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
