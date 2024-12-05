import { DropdownItem } from './dropdown-list-item.model';
import { Item } from './dropdown-values.model';
import { Translation } from '@shared/models/translations.model';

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
	translations: Translation;
}
export interface PopulatedEducationInformationItem {
	currently_studying: boolean;
	_id: string;
	country: DropdownItem;
	city: DropdownItem;
	university_or_school: DropdownItem;
	field_of_study: DropdownItem;
	educational_qualification: DropdownItem;
	grading_system: number;
	grade: string;
	start_date: Date;
	end_date: Date;
	translations: Translation;
}
