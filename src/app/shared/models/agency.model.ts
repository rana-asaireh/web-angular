export interface Country {
	_id: string;
	job_seeker: string;
	job_post: string;
}

export interface City {
	_id: string;
	job_seeker: string;
	job_post: string;
}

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
