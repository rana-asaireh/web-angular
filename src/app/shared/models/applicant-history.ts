import { CreatedBy } from './created-by.model';
import { JobPostGETModel } from './job-post.model';
import { CurrentStage, ProcessLog, StageObj } from './process-logs.model';

export interface ApplicantHistory {
	_id: string;
	job_post: JobPostGETModel;
	process_logs: (ProcessLog & { at: Date })[];
	created_by: CreatedBy;
	updated_by: CreatedBy;
	matching_score: number;
	scoring_criteria_percentage: number;
	createdAt: string;
	deleted: boolean;
	jobseeker: string;
	current_stage: CurrentStage;
	stages: StageObj[];
	uploaded_by: CreatedBy;
	created_at: string;
	updated_at: string;
	__v: number;
}
