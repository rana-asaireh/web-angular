import { DROPDOWN_VALUES } from '@shared/constants';

export interface DynamicInput {
	placeholder: string;
	key?: string;
	label: string;
	type: string;
	validations: Validations;
	options: Option[];
	answer?: string[];
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES;
	config?: DynamicInputConfigs;
}

export interface DynamicInputConfigs {
	hideTopLabel?: boolean;
}

export interface Validations {
	exists: boolean;
}

export interface Option {
	_id: string;
	option: string;
	with_comment?: boolean;
}
