export interface ReferenceCheckEasyApprovalDetails {
	job_title: string;
	candidate_name: string;
	reference_feedback?: string;
	checklist_id: string;
	status: typeof REFERENCE_CHECK_STATUS[keyof typeof REFERENCE_CHECK_STATUS];
}

export const REFERENCE_CHECK_STATUS = {
	ACTIVE: 'Active',
	EXPIRED: 'Expired',
} as const;
