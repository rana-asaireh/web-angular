import { DROPDOWN_VALUES } from '@shared/constants';
import { EffectAllowed } from 'ngx-drag-drop';

export interface DynamicInput {
	_id?: string;
	placeholder?: string;
	key: string;
	label: string;
	type: string;
	options?: Option[];
	answer?: string[];
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES;
	dropdown_values_type?: string;
	config?: DynamicInputConfigs;
	value?: any;
	children?: DynamicInput[];
	validations?: Validations;
	allowed_effect?: EffectAllowed;
	pre_defined?: boolean;
	multiple?: boolean;
	deleted?: boolean;
	// TODO:: add dep type
	dependency?: any;
	keyReference?: number;
	isHidden?: boolean;
	dropdown_values_options_exist?: boolean;
}

export interface DynamicInputConfigs {
	hideTopLabel?: boolean;
	classes?: string;
	labelClasses?: string;
	isSwitch?: boolean;
	switchSize?: string;
	focus?: boolean;
	multiple?: boolean;
	isReadOnly?: boolean;
	orderMaxLimit?: number;
	radioListClasses?: string;
}

export interface Validations {
	exists?: boolean;
	isEmail?: boolean;
	isFloat?: boolean;
	max?: number;
	min?: number;
}

export interface Option {
	_id: string;
	option: string;
	label?: string;
	with_comment?: boolean;
}
