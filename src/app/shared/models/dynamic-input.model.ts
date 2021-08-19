import { DROPDOWN_VALUES } from '@shared/constants';

export interface DynamicInput {
	_id: string;
	placeholder: string;
	label: string;
	type: string;
	validations: Validations;
	options: Option[];
	answer?: string[];
	with_comment: boolean;
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES;
}

export interface Validations {
	exists: boolean;
}

export interface Option {
	_id: string;
	option: string;
}
