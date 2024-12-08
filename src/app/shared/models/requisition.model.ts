import { FinalApprovers } from './offer-requisition.model';

export interface Requisition {
	type?: string;
	org_structure: boolean;
	final_approvers: FinalApprovers[];
}

export const REQUISITION_TYPE = {
	JOB_VACANCY: 'job-vacancy',
};

export const REQUISITION_STRUCTURE_TYPE = {
	ORG: 'org',
	FIXED: 'fixed',
};
