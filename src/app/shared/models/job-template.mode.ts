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
}
