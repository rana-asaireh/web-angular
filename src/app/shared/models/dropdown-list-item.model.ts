import { Translation } from '@shared/models/translations.model';
import { PaginatedResponse } from './paginated.model';

export interface DropdownListItem {
	_id: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
	name?: string;
	translations?: Translation;
}

export interface Translations {
	AR: { name: string };
	EN: { name: string };
}

export interface DropdownItem {
	_id: string;
	deleted: boolean;
	type: string;
	name: string;
	created_at: Date;
	updated_at: Date;
	translations: Translations;
	__v: number;
}

export interface DropdownItems extends PaginatedResponse {
	docs: DropdownItem[];
}
