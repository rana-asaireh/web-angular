import { CreatedBy } from './hiring-offer.model';
import { PaginatedResponse } from './paginated.model';

export interface SystemLanguages extends PaginatedResponse {
	docs: SystemLanguage[];
}

export interface SystemLanguage {
	created_by: CreatedBy;
	right_to_left: boolean;
	is_default: boolean;
	_id: string;
	deleted: boolean;
	name: string;
	abbreviation: string;
	created_at: Date;
	updated_at: Date;
	__v: number;
}
export interface AddUpdateSystemLanguage {
	name: string;
	right_to_left: string;
	abbreviation: string;
	is_default: string;
}

export interface LanguageCodes extends PaginatedResponse {
	docs: LanguageCode[];
}

export interface LanguageCode {
	_id: string;
	language: string;
	code: string;
	__v: number;
	created_at: Date;
	updated_at: Date;
}
