import { PaginatedResponse } from '@shared/models/paginated.model';

export interface SalaryScaleUnit {
	deleted: boolean;
	_id: string;
	name: string;
	level: string;
	__v: number;
}

export interface SalaryScaleUnitsModel extends PaginatedResponse {
	docs: SalaryScaleUnit[];
}
