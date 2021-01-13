export interface User {
	roles: any[];
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	email: string;
	created_at: Date;
	updated_at: Date;
	phone_number: string;
	mobile_number: string;
	last_login_date: Date;
	login_count: number;
	confirmed: boolean;
	confirmation_token: string;
	reset_password_token: string;
	reset_password_sent_at?: any;
	last_sign_in_ip: string;
	preferred_lang: string;
	__v: number;
}
