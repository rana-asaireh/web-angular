import { Country, City } from './countries-and-cities.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { FilterStatusOptions } from './user.model';
export interface Agency {
	country: Country;
	city: City;
	profiles_uploaded: number;
	jobs_assigned: number;
	login_count: number;
	deleted: boolean;
	type: string;
	_id: string;
	name: string;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	reset_password_token: string;
	created_at: Date;
	updated_at: Date;
	last_activity_date: Date;
	full_name: string;
	__v: number;
	last_login_date: Date;
	last_sign_in_ip: string;
}

export interface AgencyStatistics {
	profiles_uploaded: number;
	job_application_uploaded: number;
	jobs_assigned: number;
	jobs_active: number;
}
export interface Cv {
	file: string;
	default: boolean;
}
export interface CandidateData {
	first_name: string;
	last_name: string;
	date_of_birth: string;
	nationality: string;
	highest_education: string;
	certificates?: Certificate[];
	current_country_of_residence: string;
	current_city_of_residence: string;
	years_of_experience: number;
	last_month_salary: number;
	expected_monthly_salary: number;
	availability: string;
	mobile_number: string;
	email: string;
	visa_status: string;
	visa_expiry_date?: string;
	profile_picture: string;
	cvs: Cv[];
	job_title: string;
	sector_experience: string;
	gender: string;
	job_post?: string;
	cv_link?: string;
	expected_monthly_salary_percentage_range?: string;
}

export interface AgencyModel extends PaginatedResponse {
	docs: Agency[];
}

export interface Cv {
	file: string;
}

export interface Certificate {
	certificate: string;
}

export interface BulkCVObject {
	first_name: string;
	last_name: string;
	email: string;
	mobile_number: string;
	job_title: string;
	sector_experience: string;
	current_country_of_residence: string;
	current_city_of_residence: string;
	gender: string;
	profile_picture: string;
	cvs: Cv[];
	certificates: Certificate[];
	date_of_birth: string;
	nationality: string;
	highest_education: string;
	years_of_experience: number;
	last_month_salary: number;
	expected_monthly_salary: number;
	availability: string;
	visa_status: string;
	job_post: string;
}

export interface AgencyEmployee extends Agency {
	middle_name?: string;
	parent?: Agency;
}

export interface PaginatedEmployeesResponse extends PaginatedResponse {
	docs: AgencyEmployee[];
}

export interface AgencyEmployeeFilter {
	page?: number;
	query?: string;
	parent?: string;
	status?: FilterStatusOptions;
}
export interface AgencyDocument {
	_id?: string;
	file_key: string;
	file_name: string;
	description: string;
	agency: string;
	at?: string;
}

export interface PaginatedAgencyDocument extends PaginatedResponse {
	docs: AgencyDocument[];
}

export interface AgencyDocuments extends PaginatedResponse {
	docs: AgencyDocument[];
}
