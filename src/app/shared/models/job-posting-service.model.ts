export interface JobPostingServiceGetModel {
	_id: string;
	name: string;
	enabled: boolean;
	icon: string;
	latest_share_at?: Date;
}

export interface JobShareError {
	Field: { $t: string };
	Message: { $t: string };
}

export interface JobPostingService {
	name: string;
	response?: string;
	error?: JobShareError;
}

export interface ShareJobRequestModel {
	job_post: string;
	job_posting_services: JobPostingService[];
}
