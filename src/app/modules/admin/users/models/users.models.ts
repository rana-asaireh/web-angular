export interface UsersListInterface {
	docs?: UserInterface[];
}

export interface UserInterface {
	_id?: string;
	first_name?: string;
	last_name?: string;
	email?: string;
	phone_number?: string;
	roles: string[];
	last_login_date?: string;
}
