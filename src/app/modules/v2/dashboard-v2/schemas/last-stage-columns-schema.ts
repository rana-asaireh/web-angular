import { ColumnsSchema } from '@shared/models/columns-schema.model';

export const getLastStageColumnsSchema = (): ColumnsSchema[] => {
	return [
		{
			header: 'dashboard.job_id',
			key: 'job_number',
		},
		{
			header: 'dashboard.job_title',
			key: 'job_title',
		},
		{
			header: 'dashboard.total_candidates_in_stage',
			key: 'job_total_candidates',
		},
		{
			header: '',
			key: 'application_details',
		},
	];
};
