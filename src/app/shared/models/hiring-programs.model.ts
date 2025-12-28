import { Translation } from './translations.model';

export interface HiringProgramList {
	page: number;
	docs: HiringProgramModel[];
	totalDocs: number;
	limit: number;
	totalPages: number;
}

export interface HiringProgram {
	name: string;
	internal_hiring: string;
	matching_formula: MatchingFormula[];
	translations: Translation;
	stage_template: string;
}
export interface HiringProgramModel extends HiringProgram {
	_id: string;
	deleted: boolean;
	created_at: string;
}

export interface HiringProgramForm {
	arabicName: string;
	englishName: string;
	stage_template: string;
	internal_hiring: string;
	matching_formula: MatchingFormula[];
}

export interface MatchingFormula {
	field: string;
	sub_field?: string;
	relation: string;
	value: any[];
	is_internal_data_hub: boolean;
	is_relative: boolean;
	is_job_level_related: boolean;
	compare_from_job_post: boolean;
	salary_scale_level: string;
	comparison_order: string;
	job_level_mismatch_comparison_order?: number;
	jobpost_dropdown: string;
}
