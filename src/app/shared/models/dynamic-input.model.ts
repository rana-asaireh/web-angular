import { DROPDOWN_VALUES } from '@shared/constants';

export interface DynamicInput {
	placeholder?: string;
	key?: string;
	label: string;
	type: string;
	validations?: Validations;
	options?: Option[];
	answer?: string[];
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES;
	config?: DynamicInputConfigs;
	value?: any;
}

export interface DynamicInputConfigs {
	hideTopLabel?: boolean;
	classes?: string;
	labelClasses?: string;
	isSwitch?: boolean;
	switchSize?: string;
	focus?: boolean;
}

export interface Validations {
	exists?: boolean;
	minLength?: number;
	maxLength?: number;
	email?: boolean;
	max_date?: string;
}

export interface Option {
	_id: string;
	option: string;
	label?: string;
	with_comment?: boolean;
}
