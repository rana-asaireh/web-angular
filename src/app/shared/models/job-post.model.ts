export interface UnitApprover {
	unit_id: string;
	admins: string[];
}

export interface BasicDetails {
	title: string;
	org_structure: string;
	org_structure_units: string[];
	salary_scale_units: string[];
	recruiters: string[];
	approvers: UnitApprover[];
	budgeted: boolean;
	number_of_vacancies: number;
}

export interface ExtraDetails {
	job_type: string;
	job_country: string;
	job_city: string;
	sector: string;
	functional_area: string;
	minimum_education: string;
	experience_level: string;
	benefits: any[];
	start_date: string;
	expiry_date: string;
	years_of_experience_from: number;
	years_of_experience_to: number;
	expected_monthly_salary_from: number;
	expected_monthly_salary_to: number;
	internal_hiring: boolean;
	job_description: string;
	job_requirements: string;
	joining_date: string;
	immediately: boolean;
}

export interface Preferable {
	skills: any[];
	languages: any[];
	nationalities: any[];
	visa_status: string;
	driving_license: boolean;
	country: string;
	gender: string;
	marital_status: string;
}

export interface SelectionCriteria {
	applicant_location: boolean;
	age: boolean;
	applicant_city: boolean;
	years_of_experience: boolean;
	applicant_nationality: boolean;
	experience_level: boolean;
	gender: boolean;
	language: boolean;
}

export interface RootObject {
	basic_details: BasicDetails;
	extra_details: ExtraDetails;
	preferable: Preferable;
	selection_criteria: SelectionCriteria;
}

export interface JobPostField {
	label?: string;
	key?: string;
	placeHolder?: string;
	classes?: string;
	groupLabel?: string;
	groupClasses?: string;
	children?: JobPostField[];
	options?: {
		key: string;
		value: string;
		id: number;
	}[];
	dropdownChanged?: (data: any) => void;
	dropDownSearch?: (data: any) => void;
	configs?: {
		[key: string]: any;
	};
	validation?: {
		[key: string]: boolean;
	};
}
