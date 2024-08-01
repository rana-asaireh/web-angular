import { PaginatedResponse } from '@shared/models/paginated.model';
import { Translation } from '@shared/models/translations.model';
import { CreatedBy } from './created-by.model';
import { SalaryScaleLevel } from './salary-scale.model';

export interface SalaryScaleUnit {
	deleted: boolean;
	_id: string;
	name: string;
	level?: SalaryScaleLevel;
	translations: Translation;
	created_at: string;
	created_by: CreatedBy;
	parent?: string;
}

export interface SalaryScaleUnitsModel extends PaginatedResponse {
	docs: SalaryScaleUnit[];
}
