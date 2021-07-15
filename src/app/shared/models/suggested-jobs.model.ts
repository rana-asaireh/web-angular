import { JobPostGETModel } from './job-post.model';
import { PaginatedResponse } from './paginated.model';

export interface SuggestedJobItem {
	_id: string;
	score: number;
	job_applications: any[];
	job_post: JobPostGETModel;
}

export interface SuggestedJobs extends PaginatedResponse {
	docs: SuggestedJobItem[];
}
