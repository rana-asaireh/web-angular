import { DynamicInput } from './dynamic-input.model';

export interface FiltersSchema {
	key: string;
	label: string;
	isDateRangeSchema?: boolean;
	filter_inputs: DynamicInput[];
	config?: {
		isPanelGroup?: boolean;
	};
}
