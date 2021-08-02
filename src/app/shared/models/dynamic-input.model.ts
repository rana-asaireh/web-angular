export interface DynamicInput {
	_id: string;
	placeholder: string;
	label: string;
	type: string;
	validations: Validations;
	options: Option[];
	answer: string[];
}

export interface Validations {
	exists: boolean;
}

export interface Option {
	_id: string;
	option: string;
}
