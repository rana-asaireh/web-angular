import { JobTemplate } from './job-template.model';
import { Benefit } from './benefits.model';
import { Country } from './countries-and-cities.model';
import { EducationLevel } from './education-levels.model';
import { ExperienceLevel } from './experience-levels.model';
import { FunctionalArea } from './functional-areas.model';
import { Gender } from './genders.model';
import { MaritalStatus } from './marital.model';
import { Level } from './org-structure';
import { Sector } from './sectors.model';
import { Skill } from './skills.model';
import { VisaStatus } from './visa-status.model';
import { Approver } from '@shared/models/approver.model';
import { NominatedCandidate } from './nominated-candidate.model';
import { Stage, StageTemplate } from './stages.model';
import { SharedWith, StatusHistory } from './job-post-item.model';
import { User } from './user.model';
import { DropdownItem, DropdownListItem } from './dropdown-list-item.model';
import { Currency } from './currency.model';
import { CreatedBy } from './created-by.model';
import { LogoTheme } from './web-site-settings.model';
import { InviewsJobIds } from './inviews.model';
import { SortingCriteriaModel } from './sorting-criteria.model';
import { PaginatedResponse } from './paginated.model';
import { JobQuestionsGroup } from './job-questions.model';
import { SalaryScaleUnit } from './salary-scale-units.model';
import { ExtraField } from './extra-field.model';
import { HiringProgramModel } from './hiring-programs.model';
import { Admin as AdminUser } from '@shared/models/admin.model';

export interface UnitApprover {
	unit_id: string;
	admins: any[];
	status?: Status;
}
export interface JobRequestLimited {
	from: string;
	to: string;
}
export interface Translations {
	AR: { name: string };
	EN: { name: string };
}
export interface JobPostStatus {
	name: string;
	translations?: Translations;
}
export interface Status {
	status: JobPostStatus;
	reason: string;
	by: User;
	at: Date;
	delegatee?: Admin;
}
export interface FinalApprovers {
	admins: AdminUser[];
	order: number;
	status?: Status;
	unit_id?: string;
}
export interface BasicDetails {
	title: string;
	org_structure: string;
	org_structure_units: string[];
	recruiters?: string[];
	approvers?: UnitApprover[];
	final_approvers?: FinalApprovers[];
	hiring_managers?: string[];
	business_partners?: BusinessPartner[];
	budgeted: boolean;
	number_of_vacancies: number;
	job_request_limited: JobRequestLimited;
	requisition_type?: string;
	applicants_names?: string[];
}

export interface ExtraDetails {
	_id?: string;
	job_type: any;
	job_country: any;
	job_city: any;
	sector: any;
	functional_area: any;
	minimum_education: any;
	experience_level: any;
	benefits: any[];
	start_date: string;
	expiry_date: string;
	years_of_experience_from: number;
	years_of_experience_to: number;
	salary_currency: Currency;
	expected_monthly_salary_from: number;
	expected_monthly_salary_to: number;
	converted_expected_monthly_salary_from?: number;
	converted_expected_monthly_salary_to?: number;
	converted_currency?: string;
	internal_hiring: InternalHiringType;
	job_description: string;
	job_requirements: string;
	joining_date: string;
	immediately: boolean;
	hiring_program?: HiringProgramModel;
}

export interface Preferable {
	skills: any[];
	languages: { language: string; level: string }[];
	nationalities: any[];
	visa_status: string;
	driving_license: boolean;
	country: string;
	gender: string;
	marital_status: string;
}

export interface SelectionCriteria {
	applicant_location: boolean;
	age: boolean;
	applicant_city: boolean;
	years_of_experience: boolean;
	applicant_nationality: boolean;
	experience_level: boolean;
	gender: boolean;
	language: boolean;
}
export type FieldsTranslations = {
	[key in string]: { job_description?: string; job_requirements?: string; title?: string };
};

export interface PaidApplyResponse {
	enabled: boolean;
	amount?: number;
	currency?: Currency;
}

export interface PaidApplyPayload {
	enabled: boolean;
	amount?: number;
	currency?: string;
}

export interface PendingPaidApply {
	awaiting_payment: boolean;
	invoice_id?: string;
	checkout_url?: string;
	invoice_status?: string;
	expires_at?: string;
	attempt_updated_at?: string;
}

export interface JobPost {
	_id?: string;
	id: string;
	basic_details: BasicDetails;
	extra_details?: ExtraDetails;
	job_code: string;
	job_template: JobTemplate;
	preferable?: Preferable;
	selection_criteria?: SelectionCriteria;
	hidden_fields?: HiddenFields;
	job_extra_fields?: ExtraField[];
	suggested?: boolean;
	translations: FieldsTranslations;
	inviews_job?: InviewsJobIds[];
	stages_clone?: string[];
	job_post_number?: number;
	job_vacancy_approvers?: FinalApprovers[];
	paid_apply?: PaidApplyPayload;
}

export interface JobPostField {
	isHidden?: boolean;
	label?: string;
	dependentFormKey?: string;
	key?: string;
	placeHolder?: string;
	classes?: string;
	groupLabel?: string;
	groupClasses?: string;
	children?: JobPostField[];
	options?: {
		key: string;
		value: string;
		id: number;
	}[];
	dropdownChanged?: (data: any) => void;
	dropDownSearch?: (data: any, field: JobPostField) => void;
	dropdownScrolledToEnd?: (field: JobPostField) => void;
	configs?: {
		[key: string]: any;
	};
	validation?: {
		[key: string]: any;
	};
	values?: { value: any; label: string; spaceBetweenRadioValues?: boolean }[];
	disabled?: boolean;
	lastRequestedPage?: number;
	lastScroll?: number;
	value?: any;
	visibilityField?: string;
}

export interface OrgStructureUnit {
	hiring_managers: string[];
	approvers: string[];
	deleted: boolean;
	_id: string;
	name: string;
	level: Level;
	created_by: string;
	created_at?: string;
	updated_at?: string;
	parent?: string;
	translations: any;
}

export interface Recruiter {
	roles: string[];
	jssi: number;
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string;
	created_at: string;
	login_count: number;
	confirmed: boolean;
	org_structures: any[];
	reset_password_token: string;
	full_name: string;
	updated_at: string;
}

export interface OrgStructure {
	_id: string;
	org_structure: string;
	unit: string;
	name?: string;
	logo: LogoTheme;
	translations: OrgStructureFieldsTranslations;
}

export interface RecruiterParam {
	name: string;
	value: string;
}

export type OrgStructureFieldsTranslations = {
	[key in string]: { name: string };
};

export interface Admin {
	roles: string[];
	jssi: number;
	deleted: boolean;
	type: string;
	_id: string;
	first_name: string;
	middle_name: string;
	last_name: string;
	full_name: string;
	email: string;
	delegatee?: Admin;
	created_at: string;
	updated_at: string;
	phone_number: string;
	mobile_number: string;
	last_login_date: string;
	login_count: number;
	confirmed: boolean;
	confirmation_token: string;
	reset_password_token: string;
	reset_password_sent_at?: any;
	last_sign_in_ip: string;
	preferred_lang: string;
	org_structures: OrgStructure[];
}

export interface HiringManager {
	admins: any[];
	_id: string;
	unit_id: string;
}

export interface BusinessPartner {
	admins?: AdminUser[];
	_id?: string;
	unit_id?: string;
}

export interface BasicDetailsPopulated {
	org_structure_units: OrgStructureUnit[];
	recruiters: Admin[];
	_id: string;
	approvers: Approver[];
	hiring_managers: HiringManager[];
	business_partners?: BusinessPartner[];
	title: string;
	org_structure: OrgStructure;
	budgeted: boolean;
	number_of_vacancies: number;
	job_request_limited: JobRequestLimited;
	final_approvers?: Approver[];
	requisition_type?: string;
	applicants_names?: string[];
	hiringManagers?: string[];
	training_partner?: string;
	program_duration?: string;
	description?: string;
	key_features?: string;
	main_objectives?: string;
	location_type?: string;
}

export interface ExtraDetailsPopulated {
	benefits: Benefit[];
	_id: string;
	job_type: Country;
	job_country: Country;
	job_city: any;
	sector: Sector;
	functional_area: FunctionalArea;
	minimum_education: EducationLevel;
	experience_level: ExperienceLevel;
	start_date: string;
	expiry_date: string;
	years_of_experience_from: number;
	years_of_experience_to: number;
	expected_monthly_salary_from: number;
	expected_monthly_salary_to: number;
	salary_currency: Currency;
	converted_expected_monthly_salary_from?: number;
	converted_expected_monthly_salary_to?: number;
	converted_currency?: string;
	internal_hiring: InternalHiringType;
	targeted_org_structures: OrgStructure[];
	job_description: string;
	job_requirements: string;
	joining_date: string;
	targeted_date_internal_hiring: string;
	immediately: boolean;
	salary_scale_units: SalaryScaleUnit[];
	age_group?: DropdownItem;
	jobseeker_registration_form: string[];
	certifications?: DropdownItem[];
	similar_job_titles?: string[];
	similar_majors?: string[];
	contract_type: DropdownItem;
	contract_period?: DropdownItem;
	hiring_program?: HiringProgramModel;
	original_hiring_program?: HiringProgramModel;
	from_integration?: boolean;
	job_level?: string;
}

export interface PreferablePopulated {
	driving_license: boolean;
	skills: Skill[];
	languages: PreferablePopulatedLanguage[];
	nationalities: Country[];
	_id: string;
	visa_status: VisaStatus;
	country: Country;
	gender: Gender;
	marital_status: MaritalStatus;
}
export interface PreferablePopulatedLanguage {
	language: DropdownListItem;
	level: string;
}

export interface PreferablePopulatedLanguage {
	language: DropdownListItem;
	level: string;
}
export interface SelectionCriteriaPopulated {
	applicant_location: boolean;
	age: boolean;
	applicant_city: boolean;
	years_of_experience: boolean;
	applicant_nationality: boolean;
	experience_level: boolean;
	gender: boolean;
	language: boolean;
	age_group: boolean;
	education_level: boolean;
	jobseeker_registration_form: boolean;
	sector: boolean;
	functional_area: boolean;
	_id: string;
}

export interface HiddenFields {
	gender: boolean;
	monthly_salary_range: boolean;
	marital_status: boolean;
	joining_date: boolean;
	org_structure_units: string[];
	expiry_date: boolean;
	sector: boolean;
	driving_license: boolean;
	experience_level: boolean;
	minimum_education: boolean;
	job_type: boolean;
	languages: boolean;
	date_published: boolean;
}

export interface ExternalShare {
	_id: string;
	with: string;
	at: Date;
	action?: string;
}

export interface JobPostGETModel {
	deleted: boolean;
	_id: string;
	current_approvers: Admin[];
	basic_details: BasicDetailsPopulated;
	extra_details: ExtraDetailsPopulated;
	preferable: PreferablePopulated;
	jobQuestionsGroups?: string;
	selection_criteria: SelectionCriteriaPopulated;
	created_by: CreatedBy;
	status_history: any[];
	created_at: string;
	updated_at: string;
	job_code: string;
	job_template: JobTemplate;
	applied?: boolean;
	my_application?: {
		_id: string;
	};
	publishing_date?: Date;
	requisition_date?: Date;
	job_post_number: number;
	nominated_candidates: NominatedCandidate[];
	visible_to_jobseeker: boolean;
	questionnaires: JobQuestionsGroup[];
	hidden_fields?: HiddenFields;
	stage_template?: StageTemplate;
	stages_clone: Stage[];
	applicants_count: number;
	external_shares?: ExternalShare[];
	latest_status: StatusHistory;
	job_extra_fields?: ExtraField[];
	comment: {
		_id: string;
		by: {
			first_name: string;
			full_name: string;
			last_name: string;
			middle_name: string;
			type: string;
			_id: string;
		};
		body: string;
		at: Date;
		delegatee?: Admin;
	};
	translations: {
		[key in string]: { job_description: string; job_requirements: string; title: string };
	};
	show_nominee_section: boolean;
	employer?: any;
	site_manager_approval: {
		_id: string;
		status: StatusHistory;
		site_manager: User;
	};
	inviews_job: InviewsJobIds[];
	scoring_criteria_clone: SortingCriteriaModel[];
	scoring_criteria_size: number;
	closed_vacancies: number;
	shared_with: SharedWith[];
	requested_by: Admin;
	requested_by_delegatee: Admin;
	published_by: Admin;
	published_by_delegatee: Admin;
	closed_by_delegatee: Admin;
	closed_by: Admin;
	closing_date?: Date;
	suggested_by: CreatedBy;
	job_vacancy_approvers?: FinalApprovers[];
	type: 'Course' | 'JobPost';
	paid_apply?: PaidApplyResponse;
	pending_paid_apply?: PendingPaidApply;
}

export type InternalHiringType = 'yes' | 'no' | 'both';

export interface JobPosts {
	docs: JobPostGETModel[];
	totalDocs: number;
	limit?: number;
	totalPages: number;
	page?: number;
	pagingCounter?: number;
	hasPrevPage?: boolean;
	hasNextPage?: boolean;
}

export interface JobsListParams {
	term?: string;
	jobPostId?: string;
	userId?: string;
	salaryScaleUnits?: string[];
}

export interface ExcelOrgStructureAdminsUnit {
	unit_id: string;
	admins: string[];
}

export interface JobPostsTitlesList extends PaginatedResponse {
	docs: { title: string }[];
}

export interface ExportableFieldsType {
	[key: string]: { label: string; key: string }[];
}

export interface JobPostFormModel {
	stages?: string[];
	orgStructureLevels?: { [key: string]: string };
	job_vacancy_approvers?: FinalApprovers[];
}

export interface JobPostAction {
	key: string;
	label?: string;
	roles?: string[] | (() => boolean | undefined);
	confirmationLabel?: string;
	icon?: string;
	isReloadListOnSuccess?: boolean;
	toastMessage?: string;
	isMainActionButton?: boolean;
	permission?: string | string[];
	rotateIcon?: boolean;
	color?: string;
	type?: string;
}

export interface JobPostActionClickedEvent {
	jobPostId: string;
	requestJob?: boolean;
}

export interface JobPostStatusApprover {
	status: string;
}

export interface ExportableFields {
	label: string;
	key: string;
	category?: string;
}
