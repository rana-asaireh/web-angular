import { SalaryScaleUnit } from './salary-scale-units.model';

export interface SalaryScaleLevel {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	__v: number;
	units: SalaryScaleUnit[];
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
	units: SalaryScaleUnit[];
	_id?: string;
	range_from: number;
	range_to: number;
	__v?: number;
}

export interface SalaryRangePayLoad {
	units: string[];
	range_from: number;
	range_to: number;
	_id?: string;
}

export interface SalaryRangeUnitJobPost extends Omit<SalaryScaleUnit, 'level'> {
	level: SalaryRange;
}
