import { SalaryScaleUnit } from './salary-scale-units.model';

export interface SalaryScaleLevel {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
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
	position_name?: string;
	avgSalary?: number;
	salary_position?: SalaryPositionPayload;
	__v?: number;
}

export interface SalaryRangePayLoad {
	units: string[];
	range_from: number;
	range_to: number;
	salary_position?: SalaryPositionPayload;
	_id?: string;
}

export interface SalaryPositionPayload {
	name?: string;
	min?: number;
	max?: number;
	average?: number;
}
