import { Item } from './dropdown-values.model';

export interface Education {
	currently_studying: boolean;
	_id: string;
	country: string;
	city: string;
	university_or_school: string;
	field_of_study: Item;
	educational_qualification: Item;
	grading_system: number;
	grade: number;
	start_date: Date;
	end_date: Date;
}
