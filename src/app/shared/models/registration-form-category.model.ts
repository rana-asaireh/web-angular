import { Translation } from '@shared/models/translations.model';
import { PaginatedResponse } from './paginated.model';
import { CreatedBy } from './created-by.model';

export interface RegistrationFormCategory {
	_id?: string;
	name: string;
	deleted?: boolean;
	translations: Translation;
	created_by?: CreatedBy;
}

export interface RegistrationFormCategoryList extends PaginatedResponse {
	docs: RegistrationFormCategory[];
}
