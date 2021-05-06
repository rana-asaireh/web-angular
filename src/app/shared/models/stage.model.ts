import { Action } from './applicant';
import { ActionCategory } from './stages.model';

export interface Stage {
	total_job_applications?: number;
	actions?: Action[];
	fixed_name: string;
	action_categories?: any[];
	_id: string;
	fixed: boolean;
	categories?: ActionCategory[];
	skippable: boolean;
	deletable: boolean;
	applications_count: number;
	deleted: boolean;
	name: string;
	final_stage: boolean;
	order: number;
	count: number;
}
