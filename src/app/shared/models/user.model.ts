export interface UserInterface {
	roles: RoleInterface[];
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
export interface UsersListInterface {
	docs?: UserInterface[];
	totalDocs: number;
	limit: number;
	page: number;
}
// }
// export interface UserInterface {
// 	_id: string;
// 	first_name?: string;
// 	last_name?: string;
// 	email?: string;
// 	phone_number?: string;
// 	roles: RoleInterface[];
// 	last_login_date?: string;
// 	deleted?: boolean;
// 	type?: string;
// 	middle_name?: string;
// }
export interface RolesInterface {
	docs: RoleInterface[];
}
export interface RoleInterface {
	_id: string;
	name: string;
	permissions: any
	deleted: boolean;
	
}

export interface FilterOptions {
	page?: number;
	email?: string;
	name?: string;
	status?: FilterStatusOptions;
}
export enum FilterStatusOptions {
	DELETED = 'deleted',
	ALL = 'all',
	ACTIVE = 'active',
}

export interface RouteParams {
	_id: string;
}