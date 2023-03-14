import { AssessmentSubmission } from './assessment.model';
import { ChecklistResponse } from './checklist.mode';
import { HireOfferModel } from './hiring-offer.model';
import { InterviewGETModel } from './interview.model';
import { Stage } from './stages.model';
import { Comment } from './team-feeds.model';

export interface CurrentStage {
	_id: string;
	actions: any[];
	comments: any[];
	at: Date;
	stage: Stage;
	by: string;
}

export interface By {
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	full_name: string;
	at: Date;
}

export interface StageObj {
	_id: string;
	stage: Stage;
	actions: any[];
	comments: Comment[];
	by: By;
	at: Date;
	interview: InterviewGETModel;
	created_by: By;
	updated_by: By;
}

export interface ProcessLog {
	job_application: string;
	stage: Stage;
	moved_back: boolean;
	comments: Comment[];
	interviews: InterviewGETModel[];
	checklist: ChecklistResponse[];
	offers: HireOfferModel[];
	shared: {
		shared: any[];
		shared_status: any[];
	};
	assessment_submissions: AssessmentSubmission[];
	created_by: By;
	updated_by: By;
	created_at: Date;
	updated_at: Date;
}

export interface DownloadProcessLogs {
	action: string;
	action_by?: string;
	date?: string;
	time?: string;
	file?: string;
	is_stage?: boolean;
}
