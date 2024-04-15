import { Translation } from '@shared/models/translations.model';

export interface SalaryScaleLevel {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	__v: number;
	units: SalaryRangeUnit[];
}

export interface SalaryRangesList {
	docs: SalaryRange[];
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

export interface SalaryRange {
	units: SalaryRangeUnit[];
	_id?: string;
	range_from: number;
	range_to: number;
	__v?: number;
}

export interface SalaryRangeUnit {
	deleted: boolean;
	_id: string;
	name: string;
	level: string;
	parent: string;
	__v: number;
	translations: Translation;
}

export interface SalaryRangeUnitJobPost {
	deleted: boolean;
	_id: string;
	name: string;
	level: SalaryRange;
	parent: string;
	__v: number;
	translations: Translation;
}
