import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EffectAllowed } from 'ngx-drag-drop';

export interface AR {
	label: string;
	placeholder: string;
}

export interface EN {
	label: string;
	placeholder: string;
}

export interface Translations {
	AR: AR;
	EN: EN;
}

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
