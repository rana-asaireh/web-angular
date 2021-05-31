import { Country, City } from './countries-and-cities.model';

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

export interface AgencyModel {
	docs: Agency[];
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
