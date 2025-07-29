export interface ReferenceCheckEasyApprovalDetails {
	job_title: string;
	candidate_name: string;
	status: typeof REFERENCE_CHECK_STATUS[keyof typeof REFERENCE_CHECK_STATUS];
	reference_name: string;
	reference_email: string;
	reference_company_name: string;
	reference_job_title: string;
	reference_phone_number: string;
	reference_feedback: string;
	reference_status: string;
	reference_submission_date: string;
	feedback_questions: {
		question: string;
		answer: string;
	}[];
}

export const REFERENCE_CHECK_STATUS = {
	ACTIVE: 'Active',
	EXPIRED: 'Expired',
} as const;
