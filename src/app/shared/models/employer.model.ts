import { Admin } from './admin.model';
import { Item } from './dropdown-values.model';
import { PaginatedResponse } from './paginated.model';

export interface Employer extends Admin {
	employer_info: Employer;
}

export interface EmployerList extends PaginatedResponse {
	docs: Employer[];
	num_of_active_companies: number;
	num_of_all_companies: number;
	num_of_inactive_companies: number;
}

export interface Employer {
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	publish_job_without_approval: false;
	activated: true;
	ability_to_create_tags: boolean;
	ability_to_search_job_seekers: boolean;
	career_fair_feature_enabled: boolean;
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
		website_url: string;
	};
	address_line_1: string;
	address_line_2: string;
	p_o_box: string;
}
