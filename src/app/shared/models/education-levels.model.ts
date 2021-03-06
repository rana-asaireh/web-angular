import { FilterStatusOptions } from './dropdown-values.model';

export interface EducationLevel {
	deleted?: boolean;
	_id?: string;
	name?: string;
	job_post?: string;
	job_seeker?: string;
	order?: number;
	type?: string;
	__v?: number;
	createdAt?: Date;
	updatedAt?: Date;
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
	status?: FilterStatusOptions;
}
