import { Translation } from './translations.model';

export interface NoticePeriod {
	_id: string;
	job_post: string;
	job_seeker: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	order: number;
	translations: Translation;
}
