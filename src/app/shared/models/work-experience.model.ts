import { Sector } from '@shared/models/sectors.model';
import { City, Country } from '@shared/models/countries-and-cities.model';

export interface WorkExperience {
	currently_working: boolean;
	_id: string;
	company: string;
	job: string;
	sector: Sector;
	country: Country;
	city: City;
	start_date: Date;
	end_date: Date;
	roles_and_responsibilities: string[];
}
