export interface JobPostingService {
	_id: string;
	name: string;
	enabled: boolean;
	icon: string;
}

export interface ShareJobRequestModel {
	job_post: string;
	job_posting_services: { name: string }[];
}
