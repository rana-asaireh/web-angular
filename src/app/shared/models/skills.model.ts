import { FilterStatusOptions } from './dropdown-values.model';

export interface Skill {
	name?: string;
	_id?: string;
	level: string;
	job_post?: string;
	job_seeker?: string;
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

export interface JobseekerSkillGetModel {
	_id: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
