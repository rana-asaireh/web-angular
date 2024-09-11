import { FieldsTranslations, OrgStructureFieldsTranslations } from './job-post.model';
import { PaginatedResponse } from './paginated.model';

export interface OrgStructure {
	_id: string;
	name: string;
	translations: OrgStructureFieldsTranslations;
}

export interface BasicDetails {
	org_structure: OrgStructure;
	title: string;
	number_of_vacancies: number;
}

export interface JobCountry {
	_id: string;
	job_seeker: string;
	job_post: string;
}

export interface JobCity {
	_id: string;
	job_seeker: string;
	job_post: string;
}

export interface ExtraDetails {
	job_country: JobCountry;
	job_city: JobCity[];
	job_type: string;
	sector: string;
	functional_area: string;
	expiry_date: Date;
	job_description: string;
}

export interface JobPost {
	basic_details: BasicDetails;
	extra_details: ExtraDetails;
	_id: string;
	publishing_date: Date;
	translations: FieldsTranslations;
	job_post_number: number;
}

export interface Agency {
	_id: string;
	name: string;
}

export interface SharedBy {
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
}

export interface AgencySharedJob {
	job_post: JobPost;
	agency: Agency;
	shared_by: SharedBy;
	cvs_uploaded: number;
	_id: string;
	created_at: Date;
	updated_at: Date;
	__v: number;
}
export interface AgencySharedJobsGetModel extends PaginatedResponse {
	docs: AgencySharedJob[];
}
