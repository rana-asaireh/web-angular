import { FilterStatusOptions } from './dropdown-values.model';

export interface FunctionalArea {
	deleted?: boolean;
	_id?: string;
	name?: string;
	job_post: string;
	job_seeker: string;
	order?: number;
	type?: string;
	__v?: number;
	createdAt?: Date;
	updatedAt?: Date;
}

export interface FunctionalAreasList {
	docs: FunctionalArea[];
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
	limit?: number;
}
