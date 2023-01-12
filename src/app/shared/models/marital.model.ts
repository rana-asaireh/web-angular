import { Translation } from '@shared/models/translations.model';

export interface MaritalStatus {
	deleted?: boolean;
	_id: string;
	name: string;
	job_post: string;
	job_seeker: string;
	type?: string;
	created_at?: string;
	updated_at?: string;
	order?: number;
	translations: Translation;
}

export interface MaritalStatusesList {
	docs: MaritalStatus[];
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
	status?: string;
}

export interface DropDownValue {
	id: number;
	key: string;
	value: string;
}
