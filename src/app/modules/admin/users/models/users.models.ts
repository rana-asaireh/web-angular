export interface UsersListInterface {
	docs?: UserInterface[];
	totalDocs: number;
	limit: number;
	page: number;
}
export interface UserInterface {
	_id: string;
	first_name?: string;
	last_name?: string;
	email?: string;
	phone_number?: string;
	roles: Role[];
	last_login_date?: string;
	deleted: boolean;
	type: string;
	middle_name: string;
}

export interface Role {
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