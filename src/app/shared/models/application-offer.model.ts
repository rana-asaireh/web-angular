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
	created_at: Date;
	updated_at: Date;
	__v: number;
}
