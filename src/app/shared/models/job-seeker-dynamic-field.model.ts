import { PaginatedResponse } from '@shared/models/paginated.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EffectAllowed } from 'ngx-drag-drop';
import { Translations } from '@shared/models/job-seeker-translation-field.model';
import { Validations } from '@shared/models/registration-form.model';

export interface JobSeekerDynamicInput extends DynamicInput {
	_id?: string;
	key: string;
	label: string;
	type: string;
	placeholder: string;
	translations: Translations;
	multiple: boolean;
	options: any[];
	children: JobSeekerDynamicInput[];
	validations: Validations;
	allowed_effect: EffectAllowed;
	pre_defined: boolean;
}

export interface JobSeekerDynamicModel extends PaginatedResponse {
	docs: JobSeekerDynamicInput[];
}
