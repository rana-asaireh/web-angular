import { Employer } from './employer.model';
import { Role } from './user.model';

export interface Admin {
	roles: Role[];
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	full_name: string;
	delegatee?: Admin;
	name?: string;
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
	jssi?: number;
	admin_org_structures: any[];
	__v: number;
	can_request_job?: boolean;
	can_receive_applicant?: boolean;
	employer_info?: Employer;
	multi_factor_authentication_enabled?: boolean;
	admins?: { _id: string; full_name: string }[];
}

export interface AdminsList {
	docs: Admin[];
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
