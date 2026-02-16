import { FilterStatusOptions } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

export interface Benefit {
	deleted?: boolean;
	type?: string;
	_id: string;
	name?: string;
	job_post?: string;
	job_seeker?: string;
	icon?: string;
	imageLoadError?: boolean;
	iconUrl?: string;
	translations?: Translation;
}
export interface BenefitsList {
	docs: Benefit[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface FilterOptions {
	page?: number;
	name?: string;
	status?: FilterStatusOptions;
}

export interface CalculatedBenefitsResponse {
	is_converted: string;
	all_benefits: CalculatedBenefits[];
	default_all_benefits?: CalculatedBenefits[];
}

export interface CalculatedBenefits {
	_id: string | null;
	benefits: CalculatedBenefit[];
	name: string;
	sum: number;
	type?: string;
}

export interface CalculatedBenefit {
	name: string;
	value: number;
	percentage?: string;
	sub_benefits?: CalculatedBenefit[];
	translations: Translation;
}

export interface BenefitFormValue {
	translations: Translation[];
	formula?: string;
	amount?: number;
	percentage?: number;
	subBenefits: BenefitFormValue[];
}

export interface BenefitsDetails {
	base_salary: string;
	total_salary?: number;
	benefits?: CalculatedBenefit[];
	currency?: string;
}
