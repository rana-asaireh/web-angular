import { CreatedBy } from './created-by.model';
import { JobPost } from './job-post.model';
import { CurrentStage, ProcessLog, StageObj } from './process-logs.model';

export interface ApplicantHistory {
	_id: string;
	job_post: JobPost;
	process_logs: (ProcessLog & { at: Date })[];
	created_by: CreatedBy;
	updated_by: CreatedBy;
	matching_score: number;
	job_offers: any[];
	visa: any[];
	scoring_criteria_percentage: number;
	createdAt: string;
	deleted: boolean;
	jobseeker: string;
	job_seeker_cv: any;
	current_stage: CurrentStage;
	stages: StageObj[];
	uploaded_by: CreatedBy;
	created_at: string;
	shared: any[];
	interview_suggested_dates: any[];
	shared_status: any[];
	updated_at: string;
	__v: number;
}
