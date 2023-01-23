import { DynamicInput } from './dynamic-input.model';

export interface FiltersSchema {
	key: string;
	label: string;
	filter_inputs: DynamicInput[];
	type?: string;
}
