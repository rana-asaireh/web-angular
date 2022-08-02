import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

export interface JobSeekerDynamicField extends PaginatedResponse {
	docs: DynamicInput[];
}
