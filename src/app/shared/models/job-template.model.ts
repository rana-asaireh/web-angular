import { PaginatedResponse } from './paginated.model';
import { Sector } from './sectors.model';
import { FunctionalArea } from './functional-areas.model';
import { DropdownListItem } from './dropdown-list-item.model';
import { ExcelOrgStructureAdminsUnit, HiringManager, UnitApprover } from './job-post.model';
import { Approver } from './approver.model';
import { Admin } from './admin.model';
import { CreatedBy } from './hiring-offer.model';
import { SalaryScaleUnit } from './salary-scale-units.model';

export interface JobTemplates extends PaginatedResponse {
	docs: JobTemplate[];
}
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
	languages?: LanguageWithLevel[];
	skills?: DropdownListItem[];
	org_structure_units?: any[];
	salary_scale_units?: SalaryScaleUnit[];
	org_structure?: any;
	job_degrees?: JobDegree[];
	recruiters?: Admin[];
	approvers?: Approver[];
	hiring_managers?: HiringManager[];
	business_partners?: UnitApprover[];
	created_by?: CreatedBy;
	translations: {
		[key in string]: { job_description: string; job_requirements: string; job_title: string };
	};
}
export interface LanguageWithLevel extends DropdownListItem {
	level: string;
}
export interface JobDegree {
	_id: string;
	name: string;
	ar_name: string;
	fahr_grade_id: string;
}

export interface JobTemplateResponse extends PaginatedResponse {
	docs: JobTemplate[];
}

export type BulkJobTemplateFieldsTranslations = {
	[key in string]: { job_description: string; job_requirements: string; job_title: string };
};

export interface BulkJobTemplateObject {
	title?: string;
	functional_area?: string;
	sector?: string;
	minimum_education?: string;
	languages?: string[];
	skills?: string[];
	approvers?: ExcelOrgStructureAdminsUnit[];
	hiring_managers?: ExcelOrgStructureAdminsUnit[];
	years_of_experience_from?: string;
	years_of_experience_to?: string;
	org_structure?: string;
	salary_scale_units?: string[];
	org_structure_units?: string[];
	job_requirements?: string;
	job_description?: string;
	job_code?: string;
	job_title?: string;
	translations: BulkJobTemplateFieldsTranslations;
	business_partners?: ExcelOrgStructureAdminsUnit[];
}
