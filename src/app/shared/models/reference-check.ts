import { CreatedBy } from '@shared/models/created-by.model';

export interface ReferenceCheckEasyApprovalDetails {
	job_title: string;
	candidate_name: string;
	status: typeof REFERENCE_CHECK_STATUS[keyof typeof REFERENCE_CHECK_STATUS];
	reference_name: string;
	reference_email: string;
	reference_company_name: string;
	reference_job_title: string;
	reference_phone_number: string;
	reference_feedback: ReferenceFeedback[];
	reference_status: string;
	reference_submission_date: string;
	feedback_questions: FeedbackQuestion[];
	created_by?: CreatedBy;
	reference_submitted: boolean;
}

export const REFERENCE_CHECK_STATUS = {
	ACTIVE: 'Active',
	EXPIRED: 'Expired',
} as const;

export interface ReferenceFeedback {
	feedback: string;
	order: number;
}
export interface FeedbackQuestion {
	question: string;
	order: number;
}
