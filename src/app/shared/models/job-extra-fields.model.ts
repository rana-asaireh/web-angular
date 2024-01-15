import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobExtraFieldInput extends DynamicInput {
	_id?: string;
	name?: string;
	is_exportable?: boolean;
	is_importable?: boolean;
	visible_to_jobseeker?: boolean;
	deleted?: boolean;
}

export interface JobExtraFieldItem extends JobExtraFieldInput {
	_id: string;
	name: string;
	created_at: Date;
	updated_at: Date;
	deleted: boolean;
	__v: number;
}
export interface JobExtraFieldsList extends PaginatedResponse {
	docs: JobExtraFieldItem[];
}
