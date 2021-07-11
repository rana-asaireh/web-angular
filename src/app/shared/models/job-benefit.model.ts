export interface Level {
	_id: string;
	units: string[];
	deleted: boolean;
	name: string;
	order: number;
	__v: number;
}

export interface SalaryScaleUnit {
	_id: string;
	deleted: boolean;
	name: string;
	level: Level;
	parent: string;
	__v: number;
}

export interface Country {
	_id: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface City {
	_id: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface OrganizationStructure {
	_id: string;
	name: string;
}

export interface CandidateNationality {
	_id: string;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Details {
	percentage: string;
	amount: string;
}

export interface SubBenefit {
	_id: string;
	name: string;
	value: number;
	percentage: number;
}

export interface Benefit {
	_id: string;
	name: string;
	type: number;
	details: Details;
	sub_benefits: SubBenefit[];
}

export interface CreatedBy {
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
}

export interface BenefitItem {
	_id: string;
	deleted: boolean;
	salary_scale_units: SalaryScaleUnit[];
	countries: Country[];
	cities: City[];
	organization_structure: OrganizationStructure;
	candidate_nationalities: CandidateNationality[];
	benefits: Benefit[];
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
