import { Translation } from '@shared/models/translations.model';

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
