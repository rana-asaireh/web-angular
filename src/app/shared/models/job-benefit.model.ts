import { DropdownListItem } from './dropdown-list-item.model';
import { Translation } from '@shared/models/translations.model';
import { SalaryScaleUnit } from './salary-scale-units.model';

export interface Level {
	_id: string;
	units: string[];
	deleted: boolean;
	name: string;
	order: number;
	__v: number;
}

// export interface SalaryScaleUnit {
// 	_id: string;
// 	deleted: boolean;
// 	name: string;
// 	level: Level;
// 	parent: string;
// 	__v: number;
// 	translations?: Translation;
// }

export interface City extends DropdownListItem {
	country: string;
}

export interface OrganizationStructure {
	_id: string;
	name: string;
}

export interface Details {
	percentage: string;
	amount: string;
	formula: string;
}

export interface SubBenefit {
	_id: string;
	name: string;
	value: number;
	percentage: number;
	translations: Translation;
}

export interface Benefit {
	_id: string;
	name: string;
	type: number;
	details: Details;
	sub_benefits: SubBenefit[];
	translations: Translation;
}

export interface CreatedBy {
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	at?: string;
}

export interface BenefitItem {
	_id: string;
	deleted: boolean;
	salary_scale_units: SalaryScaleUnit[];
	country: DropdownListItem;
	name: string;
	city: City;
	organization_structure: OrganizationStructure;
	candidate_nationalities: DropdownListItem[];
	benefits: Benefit[][];
	created_by: CreatedBy;
}

export interface JobBenefit {
	docs: BenefitItem[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}
