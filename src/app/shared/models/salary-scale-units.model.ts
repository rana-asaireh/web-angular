import { PaginatedResponse } from '@shared/models/paginated.model';
import { Translation } from '@shared/models/translations.model';

export interface SalaryScaleUnit {
	deleted: boolean;
	_id: string;
	name: string;
	level: string;
	__v: number;
	translations?: Translation;
	created_at: string;
	created_by: { at: string; first_name: string; last_name: string; full_name: string };
}

export interface SalaryScaleUnitsModel extends PaginatedResponse {
	docs: SalaryScaleUnit[];
}
