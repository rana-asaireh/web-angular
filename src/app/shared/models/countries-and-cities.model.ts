import { FilterStatusOptions } from './dropdown-values.model';

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
	limit?: number;
}
export interface Country {
	name: string;
	_id: string;
}
export interface CountriesList {
	docs: Country[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}
export interface CitiesList {
	docs: any[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}
