import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EffectAllowed } from 'ngx-drag-drop';
import { Translations } from '@shared/models/job-seeker-translation-field.model';

export interface JobSeekerDynamicInput extends DynamicInput {
	multiple: boolean;
	children: JobSeekerDynamicInput[];
	pre_defined: boolean;
	_id?: string;
	translations?: Translations;
	allowed_effect?: EffectAllowed;
}

export interface JobSeekerDynamicModel extends PaginatedResponse {
	docs: JobSeekerDynamicInput[];
}
