import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface ExtraField extends DynamicInput {
	_id?: string;
	is_exportable?: boolean;
	is_importable?: boolean;
	visible_to_jobseeker?: boolean;
	deleted?: boolean;
}

export interface ExtraFieldsList extends PaginatedResponse {
	docs: ExtraField[];
}

export interface ExtraFieldValue {
	input: ExtraField;
	object_id: string;
}
