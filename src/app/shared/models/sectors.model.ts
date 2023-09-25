import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

export interface Sector {
	deleted?: boolean;
	_id?: string;
	name?: string;
	job_post?: string;
	job_seeker?: string;
	order?: number;
	type?: string;
	__v?: number;
	created_at?: Date;
	updated_at?: Date;
	translations?: Translation;
	inviews_id?: string;
}

export interface SectorsList {
	docs: Sector[];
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
