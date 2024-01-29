import { Item } from './dropdown-values.model';
import { PaginatedResponse } from './paginated.model';
import { User } from './user.model';

export interface EmployerList extends PaginatedResponse {
	docs: User[];
}

export interface Employer extends User {
	employer_company: EmployerCompany;
}
export interface EmployerCompany {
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
	website_url: string;
}
