import { FilterStatusOptions } from './dropdown-values.model';

export interface ExperienceLevel {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	type: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface ExperienceLevelsList {
	docs: ExperienceLevel[];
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
