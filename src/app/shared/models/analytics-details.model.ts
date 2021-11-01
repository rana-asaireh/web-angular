import { PaginatedResponse } from '@shared/models/paginated.model';

export interface JobPost {
	_id: string;
	title: string;
}

export interface JobSeeker {
	_id: string;
	first_name: string;
	last_name: string;
}

export interface Doc {
	job_posts: JobPost[];
	job_seeker: JobSeeker;
}

export interface AnalyticsDetailsModel extends PaginatedResponse {
	docs: Doc[];
}
