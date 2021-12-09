import { DROPDOWN_VALUES } from '@shared/constants';

export interface DynamicInput {
	placeholder?: string;
	key?: string;
	label: string;
	type: string;
	validations: Validations;
	options?: Option[];
	answer?: string[];
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES;
	dropdown_values_type?: string;
	config?: DynamicInputConfigs;
	value?: any;
	dropdown_values_options_exist?: boolean;
}

export interface DynamicInputConfigs {
	hideTopLabel?: boolean;
	labelClasses?: string;
	isSwitch?: boolean;
	switchSize?: string;
	radioListClasses?: string;
	multiple?: boolean;
}

export interface Validations {
	exists?: boolean;
}

export interface Option {
	_id: string;
	option: string;
	label?: string;
	with_comment?: boolean;
}
