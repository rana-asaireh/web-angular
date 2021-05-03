import { Action } from './applicant';

export interface Stage {
	_id?: string;
	name: string;
	fixed_name?: string;
	order?: number;
	final_stage?: boolean;
	total_job_applications?: number;
	actions?: Action[];
	action_categories?: any[];
}
