import { PaginatedResponse } from './paginated.model';
import { Sector } from './sectors.model';
import { FunctionalArea } from './functional-areas.model';
import { Language } from './languages.model';
import { DropdownListItem } from './dropdown-list-item.model';
export interface JobTemplate {
	_id: string;
	job_code: string;
	functional_area: FunctionalArea;
	sector: Sector;
	title: string;
	job_title: string;
	job_requirements: string;
	job_description: string;
	deleted: boolean;
	minimum_education?: DropdownListItem;
	years_of_experience_from?: number;
	years_of_experience_to?: number;
	languages?: Language[];
	skills?: DropdownListItem[];
	org_structure_units?: any[];
	salary_scale_units?: any[];
	org_structure?: any;
}

export interface JobTemplateResponse extends PaginatedResponse {
	docs: JobTemplate[];
}
