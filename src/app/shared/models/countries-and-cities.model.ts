import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
	limit?: number;
	sort?: string;
}
export interface Country {
	name?: string;
	job_post?: string;
	job_seeker?: string;
	_id: string;
	deleted?: boolean;
	translations?: Translation;
	is_other?: boolean;
	nationality_translations?: Translation;
	inviews_id?: string;
}
export interface City {
	name?: string;
	job_post?: string;
	job_seeker?: string;
	_id: string;
	deleted?: boolean;
	country?: string;
	translations?: Translation;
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
