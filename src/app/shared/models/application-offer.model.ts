import { Approver } from '@shared/models/approver.model';

export interface ApplicationOffer {
	salary_scale_units: string[];
	approved: number;
	deleted: boolean;
	_id: string;
	job_application: string;
	offer_letter: string;
	offer_letter_content: string;
	created_by: string;
	approvers: Approver[];
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}
