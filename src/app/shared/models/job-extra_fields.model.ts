import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobExtraFieldInput extends DynamicInput {
	is_exportable?: boolean;
	is_importable?: boolean;
	visible_to_jobseeker?: boolean;
}
export interface JobExtraFieldsGroup {
	deleted: boolean;
	_id: string;
	name: string;
	job_extra_fields: JobExtraFieldInput[];
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}

export interface JobExtraFields extends PaginatedResponse {
	docs: JobExtraFieldsGroup[];
}
