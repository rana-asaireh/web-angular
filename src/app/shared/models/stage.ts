export interface Stage {
	_id?: string;
	name: string;
	fixed_name?: string;
	order?: number;
	final_stage?: boolean;
	total_job_applications?: number;
	actions?: Action[];
}

export interface Action {
	_id?: string;
	name: string;
	list: any[];
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}
