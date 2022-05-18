import { RegistrationForm } from '@shared/models/registration-form.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Item } from './dropdown-values.model';
import { Agency } from './agency.model';
import { DynamicInput } from './dynamic-input.model';
import { NoticePeriod } from './notice-period.model';

export interface FilterAccordionSectionBasicChild {
	name?: string;
	id?: string;
	key?: string;
	type?: string;
	title?: string;
	value?: string;
}

export interface RangSlider {
	isRange: boolean;
	step: number;
	min: number;
	max: number;
}

export interface DynamicInputChild {
	isDynamicInput: boolean;
	dynamicInput: DynamicInput;
	classes?: string;
}

export interface DateRangeChild {
	key: string;
	isDateRange: boolean;
	title: string;
}

export type FilterAccordionSectionChild =
	| FilterAccordionSection
	| FilterAccordionSectionBasicChild
	| TextBox
	| TextBox
	| Dropdown
	| RangSlider
	| DynamicInputChild
	| DateRangeChild;

export interface FilterAccordionSection {
	type: 'accordion' | 'dropdown' | 'custom' | 'input-range' | 'date-range' | 'subSection';
	key: string;
	mapperKey?: string;
	title: string;
	children: FilterAccordionSectionChild[];
	itemLimit?: number;
	isDateRange?: boolean;
	showSearchBar?: boolean;
	dropDownChildren?: boolean;
	min?: number;
	max?: number;
	isStatus?: boolean;
	scope?: any[];
	step?: number;
	hideSearchBar?: boolean;
	skip?: boolean;
}

export interface Country {
	_id: string;
	count: number;
	country: Item;
}

export interface City {
	_id: string;
	count: number;
	city: Item;
}

export interface University {
	_id: string[];
	count: number;
	university: Item;
}

export interface Sector {
	_id: string;
	count: number;
	sector: Item;
}
export interface FunctionalArea {
	_id: string;
	count: number;
	functional_area: Item;
}

export interface ExperienceLevel {
	_id: string;
	count: number;
	experience_level: Item;
}

export interface Education {
	_id: string;
	count: number;
	highest_education: Item;
}

export interface FieldsOfStudy {
	_id: string[];
	count: number;
	field_of_study: Item;
}

export interface Language {
	_id: string[];
	count: number;
	language: Item;
}

export interface Nationality {
	_id: string;
	count: number;
	nationality: Item;
}

export interface VisaStatus {
	_id: string;
	count: number;
	visa_status: Item;
}

export interface Gender {
	_id: string;
	count: number;
	gender: Item;
}

export interface MaritalStatus {
	_id: string;
	count: number;
	marital_status: Item;
}
export interface CurrentJobType {
	_id: string;
	count: number;
	current_job_type: Item;
}
export interface TypeOfUser {
	_id: string;
	count: number;
}

export interface Filters {
	countries?: Country[];
	cities?: City[];
	universities?: University[];
	sectors?: Sector[];
	functional_areas?: FunctionalArea[];
	experience_levels?: ExperienceLevel[];
	education?: Education[];
	fields_of_study?: FieldsOfStudy[];
	languages?: Language[];
	nationalities?: Nationality[];
	registration_form?: RegistrationForm[];
	visa_statuses?: VisaStatus[];
	gender?: Gender[];
	marital_statuses?: MaritalStatus[];
	type_of_user?: TypeOfUser[];
	current_job_type?: CurrentJobType[];
	notice_period?: NoticePeriod[];
	agency?: Agency[];
	grading_system?: number[];
}

export interface FilterValueSchema {
	name: string;
	control: any;
	single?: boolean;
	limit?: boolean;
	type?: string;
	isDate?: boolean;
}
