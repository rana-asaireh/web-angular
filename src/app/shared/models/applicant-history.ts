import { JobPost } from './job-post.model';
import { ProcessLog } from './process-logs.model';

export interface ApplicantHistory {
	_id: string;
	job_post: JobPost;
	process_logs: ProcessLog[];
}
