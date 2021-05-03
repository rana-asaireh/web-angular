import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

export interface FilterAccordionSectionBasicChild {
	name?: string;
	id?: string;
	key?: string;
	type?: string;
	title?: string;
}
export interface RangSlider {
	isRange: boolean;
	step: number;
	min: number;
	max: number;
}
export type FilterAccordionSectionChild =
	| FilterAccordionSection
	| FilterAccordionSectionBasicChild
	| TextBox
	| Dropdown
	| RangSlider;
export interface FilterAccordionSection {
	type: 'accordion' | 'dropdown' | 'custom' | 'input-range' | 'date-range';
	key: string;
	title: string;
	children: FilterAccordionSectionChild[];
	itemLimit?: number;
	isDateRange?: boolean;
	hideSearchBar?: boolean;
}
