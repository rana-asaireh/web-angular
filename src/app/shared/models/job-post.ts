export interface Approver {
	admins: string[];
	_id: string;
	unit_id: string;
}

export interface HiringManager {
	admins: string[];
	_id: string;
	unit_id: string;
}

export interface BasicDetails {
	org_structure_units: string[];
	recruiters: string[];
	_id: string;
	approvers: Approver[];
	hiring_managers: HiringManager[];
	title: string;
	org_structure: string;
	budgeted: boolean;
	number_of_vacancies: number;
}

export interface Benefit {
	job_post_enabled: boolean;
	_id: string;
	job_post: string;
	icon: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface JobType {
	order: number;
	job_post_enabled: boolean;
	_id: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface JobCountry {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface JobCity {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	country: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Sector {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface FunctionalArea {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface MinimumEducation {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface ExperienceLevel {
	order: number;
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	experience_from: number;
	experience_to: number;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface ExtraDetails {
	benefits: Benefit[];
	_id: string;
	job_type: JobType;
	job_country: JobCountry;
	job_city: JobCity;
	sector: Sector;
	functional_area: FunctionalArea;
	minimum_education: MinimumEducation;
	experience_level: ExperienceLevel;
	start_date: Date;
	expiry_date: Date;
	years_of_experience_from: number;
	years_of_experience_to: number;
	expected_monthly_salary_from: number;
	expected_monthly_salary_to: number;
	internal_hiring: boolean;
	job_description: string;
	job_requirements: string;
	joining_date: Date;
	immediately: boolean;
}

export interface Skill {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Language {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Nationality {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface VisaStatus {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Country {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_seeker: string;
	job_post: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Gender {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface MaritalStatus {
	job_post_enabled: boolean;
	job_seeker_enabled: boolean;
	_id: string;
	job_post: string;
	job_seeker: string;
	__v: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Preferable {
	driving_license: boolean;
	skills: Skill[];
	languages: Language[];
	nationalities: Nationality[];
	_id: string;
	visa_status: VisaStatus;
	country: Country;
	gender: Gender;
	marital_status: MaritalStatus;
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
	_id: string;
}

export interface RootObject {
	deleted: boolean;
	_id: string;
	basic_details: BasicDetails;
	extra_details: ExtraDetails;
	preferable: Preferable;
	selection_criteria: SelectionCriteria;
	created_by: string;
	status_history: any[];
	created_at: Date;
	updated_at: Date;
	job_post_number: number;
	publishing_date: Date;
	closing_date: Date;
	__v: number;
}
