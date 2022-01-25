import { PaginatedResponse } from '@shared/models/paginated.model';
import { Translation } from '@shared/models/translations.model';

export interface SalaryScaleUnit {
	deleted: boolean;
	_id: string;
	name: string;
	level: string;
	__v: number;
	translations?: Translation;
}

export interface SalaryScaleUnitsModel extends PaginatedResponse {
	docs: SalaryScaleUnit[];
}
