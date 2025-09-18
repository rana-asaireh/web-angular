import { Translation } from './translations.model';

export interface JobPostingServiceGetModel {
	_id: string;
	name: string;
	service_name: string;
	enabled: boolean;
	icon: string;
	latest_share_at?: Date;
	translations: Translation;
}

export interface JobPostingService {
	name: string;
	response?: string;
	error?: any;
}

export interface ShareJobRequestModel {
	job_post: string;
	job_posting_services: JobPostingService[];
}
