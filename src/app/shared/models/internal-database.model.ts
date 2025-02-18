import { Currency } from './currency.model';
import { DropdownItem } from './dropdown-list-item.model';
import { OrgStructure } from './org-structure';

export interface AdditionalInfo {
	current_status?: DropdownItem;
	ecl_joining_date?: Date;
	demobilization_date_planned?: Date;
	demobilization_date_confirmed?: Date;
	new_project_name?: string;
	planned_joining_date?: Date;
	last_grade?: string;
	remark?: string;
	national_security_id?: string;
	employee_email?: string;
	latest_position?: string;
	org_structure?: OrgStructure;
	performance_measurement?: number;
}

export interface KeyTalent {
	_id?: string;
	key_talent?: DropdownItem;
	key_talent_remark?: string;
	performance_result?: DropdownItem;
	performance_result_remark?: string;
	year?: number;
}

export interface Time {
	from?: Date;
	to?: Date;
}

export interface CompensationsBenefit {
	time?: Time;
	_id?: string;
	basic_salary?: number;
	fixed_ot?: number;
	monthly_fixed_allowance?: number;
	base_pay?: number;
	site_allowance?: number;
	position_allowance?: number;
	fixed_monthly_cash?: number;
	incentive?: number;
	total_earnings?: number;
	hardship_allowance?: number;
	accommodation?: number;
	signing_bonus?: number;
	others?: number;
	certification_allowance?: number;
	total_remuneration?: number;
	currency?: Currency;
}

export interface JobDetail {
	time?: Time;
	_id?: string;
	project_name?: string;
	project_location?: string;
	project_code?: string;
	pjt_assigning_date?: Date;
	category?: DropdownItem;
	product?: DropdownItem;
	specialty?: DropdownItem;
	recommendation?: boolean;
	recommendation_remark?: string;
	vacation?: number;
	position?: string;
	duty?: string;
	function?: string;
}

export interface InternalDatabaseFields {
	additional_info: AdditionalInfo;
	_id: string;
	key_talents: KeyTalent[];
	compensations_benefits: CompensationsBenefit[];
	job_details: JobDetail[];
	specialties: SpecialtyItem[];
}

export interface SelectedTalent {
	keyTalent: { _id?: string; name?: string };
	keyTalentRemark?: string;
	performanceResult: { _id?: string; name?: string };
	performanceResultRemark?: string;
	year?: string;
}

export interface CompensationAndBenefitItem {
	benefit_time_frame_from?: Date;
	benefit_time_frame_to?: Date;
	basic_salary?: number;
	fixed_ot?: number;
	monthly_fixed_allowance?: number;
	base_pay?: number;
	site_allowance?: number;
	position_allowance?: number;
	fixed_monthly_cash?: number;
	incentive?: number;
	total_earnings?: number;
	hardship_allowance?: number;
	accommodation?: number;
	signing_bonus?: number;
	others?: number;
	certification_allowance?: number;
	total_remuneration?: number;
	accommodation_live_out_allowance?: number;
	currency?: Currency;
}

export interface JobDetailsItem {
	category?: { _id?: string; name?: string };
	job_details_time_frame_from?: Date | null;
	job_details_time_frame_to?: Date | null;
	product?: { _id?: string; name?: string };
	project_assigned_date?: Date | null;
	project_code?: string;
	project_location?: string;
	project_name?: string;
	position?: string;
	function?: string;
	duty?: string;
	recommendation: string | null;
	remark?: string;
	specialty?: { _id?: string; name?: string };
	vacation?: number;
}

export interface InternalBenchmarkItem {
	percentage: number;
	value?: number;
}

export interface SpecialtyItem {
	_id?: string;
	specialty?: DropdownItem;
	specialty_type?: DropdownItem;
	specialty_level?: DropdownItem;
}

export interface SelectedSpecialtyItem {
	specialty: { _id?: string; name?: string };
	specialty_type: { _id?: string; name?: string };
	specialty_level: { _id?: string; name?: string };
}

export interface InternalDatabaseFieldView {
	type: string;
	key: string;
	label: string;
	parentKey?: string;
	translationsPrefix?: string;
}
