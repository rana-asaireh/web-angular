import { City, Country } from './countries-and-cities.model';
import { Gender } from './genders.model';
import { PaginatedResponse } from './paginated.model';
import { RegistrationForm } from './registration-form.model';

export interface CareerFairEvent {
	_id: string;
	job_title: string;
	image: string;
	country: Country;
	city: City;
	address: string;
	gender: Gender;
	start_date: Date | string;
	end_date: Date | string;
	active: boolean;
	link?: string;
	deleted?: boolean;
	registration_form?: RegistrationForm;
	image_link?: string;
}

export interface CareerFairEventList extends PaginatedResponse {
	docs: CareerFairEvent[];
}
