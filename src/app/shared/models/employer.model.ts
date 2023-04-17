import { Item } from './dropdown-values.model';
import { Role } from './user.model';

export interface Employer {
	roles: string[] | Role[];
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	full_name: string;
	email: string;
	created_at: Date;
	updated_at?: Date;
	phone_number: string;
	mobile_number?: string;
	last_login_date?: Date;
	login_count: number;
	confirmed: boolean;
	confirmation_token?: string;
	reset_password_token: string;
	reset_password_sent_at?: any;
	last_sign_in_ip?: string;
	preferred_lang?: string;
	org_structures: any[];
	job_seeker_sequential_id?: number;
	admin_org_structures: any[];
	__v: number;
	can_request_job?: boolean;
	can_receive_applicant?: boolean;
	employer_info?: Employer;
}

export interface EmployerList {
	docs: Employer[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
	num_of_active_companies: number;
	num_of_all_companies: number;
	num_of_inactive_companies: number;
}

export interface Employer {
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	publish_job_without_approvement: false;
	activated: true;
	_id: string;
	employer_company: {
		_id: string;
		name: string;
		email: string;
		country: Item;
		city: Item;
		sector: Item;
		establishment_date: Date;
		type: string;
		classification: string;
		size: string;
		cr_number: string;
		mother_company_country: string;
		mother_company_city: string;
		profile_picture: string;
		cover_picture: string;
	};
	address_line_1: string;
	address_line_2: string;
	p_o_box: string;
}
