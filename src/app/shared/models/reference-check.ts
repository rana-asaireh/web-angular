export interface ReferenceCheckEasyApprovalDetails {
	job_title: string;
	candidate_name: string;
	reference_feedback?: string;
	status: typeof REFERENCE_CHECK_STATUS[keyof typeof REFERENCE_CHECK_STATUS];
	reference_phone_number?: string;
	reference_company_name?: string;
	submission_date?: string;
	reference_job_title?: string;
}

export const REFERENCE_CHECK_STATUS = {
	ACTIVE: 'Active',
	EXPIRED: 'Expired',
} as const;
