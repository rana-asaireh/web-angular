import { PaginatedResponse } from './paginated.model';
import { Sector } from './sectors.model';
import { FunctionalArea } from './functional-areas.model';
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
}

export interface JobTemplateResponse extends PaginatedResponse {
	docs: JobTemplate[];
}
