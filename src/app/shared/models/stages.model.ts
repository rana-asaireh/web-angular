import { DynamicInput, SelectedDate } from './dynamic-input.model';
import { Translation } from '@shared/models/translations.model';
import { User } from './user.model';
import { OfferLetter } from './hiring-offer.model';
import { SalaryScaleUnit } from './salary-scale-units.model';
import { DropdownListItem } from './dropdown-list-item.model';
import { Admin } from './admin.model';
import { ChecklistAction } from './checklist.mode';

export interface Stage {
	total_job_applications?: number;
	actions?: StageAction[];
	fixed_name: string;
	action_categories?: any[];
	_id: string;
	fixed: boolean;
	categories?: ActionCategory[];
	skippable: boolean;
	inform_candidate_to_resign?: boolean;
	deletable: boolean;
	applications_count: number;
	deleted: boolean;
	name: string;
	final_stage: boolean;
	joining_date_required?: boolean;
	with_routing_doc?: boolean;
	candidate_signature_required?: boolean;
	final_approver_signature_required?: boolean;
	on_site_candidate_signature?: boolean;
	initial_signature?: boolean;
	order: number;
	count: number;
	cc_stakeholders?: boolean;
	bcc_stakeholders?: boolean;
	translations?: Translation;
	allowed_joining_days?: number[];
	clickable?: boolean;
	offer_letters?: OfferLetter[];
	salary_scale_approvers?: boolean;
	skip_candidate_action?: boolean;
	all_approvers_signature_required?: boolean;
	number_of_last_approvers_signature_required?: number;
	salary_to_be_offered?: boolean;
	custom_emails?: CustomEmail[];
	cc_stakeholders_roles?: string[];
	bcc_stakeholders_roles?: string[];
	selected_joining_dates?: SelectedDate[];
	cc_stakeholders_emails?: string[];
	bcc_stakeholders_emails?: string[];
	cc_stakeholders_on_reject?: boolean;
	weighted_form_fields?: WeightedFormField[];
	stage_template?: StageTemplate;
	use_as_variable?: boolean;
}

export interface CustomEmail {
	action: string;
	send_to: string;
	email_list?: { email: string[]; level?: number }[];
}

export interface StagesList {
	docs: Stage[];
	hasNextPage: boolean;
	hasPrevPage: boolean;
	limit: number;
	page: number;
	pagingCounter: number;
	totalDocs: number;
	totalPages: number;
}
export interface StageActionList {
	_id: string;
	name: string;
	document: boolean;
	details: any[];
}

export interface StageAction {
	_id: string;
	name: string;
	list: StageActionList[];
	data: [
		{
			name: string;
			value: string;
			by: string;
			at: string;
		},
	];
	__v: number;
	created_at: Date;
	updated_at: Date;
	translations: any;
}

export interface UpdateStageRequest {
	stage: {
		name: string;
		skippable: boolean;
		final_stage: boolean;
		actions: string[];
		order: number;
	};
}

export interface CheckListItem {
	incharge: string[];
	_id: string;
	name: string;
	actions: ChecklistAction[];
	incharge_levels: InchargeLevels[];
	allowed_first_level_approvers: string[];
	project_locations: DropdownListItem[];
	exclude_project_locations: boolean;
	candidate_nationalities: string[];
	exclude_candidate_nationalities: boolean;
	countries_of_residence: DropdownListItem[];
	exclude_countries_of_residence: boolean;
	document: boolean;
	two_way_upload: boolean;
	required_field: boolean;
	available_for_job_seeker: boolean;
	details: any[];
	deleted?: boolean;
	input_definition?: DynamicInput;
	// this need for frontend processing
	selectedProjectLocations?: any[];
	selectedCandidateNationalities?: any[];
	selectedCountryOfResidence?: any[];
	can_confirm: Approver[];
	incharge_officers?: Admin[];
	hospital?: string;
	document_upload?: { checked: boolean; file_key: string };
	is_multi_levels_approvers: boolean;
	current_approver: Approver;
	level1_incharge?: string[];
	level2_incharge?: string[];
	custom_emails?: CustomEmail[];
	is_exportable?: boolean;
	salary_scale_units?: SalaryScaleUnit[];
	is_sensitive_data?: boolean;
	send_by_email?: SendByEmail;
	dynamic_doc_emails?: string[];
	order: number;
	toBeRemoved?: boolean;
	is_multi_levels_incharge: boolean;
	cc_stakeholders: boolean;
	cc_stakeholders_roles: string[];
	cc_stakeholders_emails: string[];
	bcc_stakeholders: boolean;
	bcc_stakeholders_roles: string[];
	bcc_stakeholders_emails: string[];
	request_on_demand?: boolean;
	use_as_variable?: boolean;
	on_demand?: {
		shared?: boolean;
		shared_at?: Date;
		shared_by?: string;
		original_incharge?: string[];
		original_incharge_officers?: string[];
	};
	assign_incharge_during_hiring_process?: boolean;
	defined_incharge?: DefinedIncharges;
	maximum_number_of_references?: number;
	additional_inputs?: DynamicInput[];
	accepted_upload_types?: string[];
}

export interface DefinedIncharges {
	defined?: boolean;
	defined_at?: Date;
	defined_by?: string;
	original_incharge_levels?: { original_incharge?: string[]; original_incharge_officers?: string[] }[];
}
export interface InchargeLevels {
	order?: number;
	incharge: string[];
	incharge_officers: string[];
	status?: string;
}
export interface InchargeFormModel {
	uploadFromRecruiter: boolean;
	uploadFromHiringManager: boolean;
	uploadFromAgency: boolean;
	uploadFromCandidate: boolean;
	uploadFromOfficer: boolean;
	incharge_officers: string[];
}

export interface ActionCategory {
	_id: string;
	name: string;
	check_list?: CheckListItem[];
	stage: string;
	__v: number;
	created_at: Date;
	updated_at: Date;
	order?: number;
}

export interface StageTemplate {
	_id?: string;
	name: string;
	translations: Translation;
	deleted?: boolean;
	created_at?: string;
}

export interface StageTemplateList {
	docs: StageTemplate[];
	hasNextPage: boolean;
	hasPrevPage: boolean;
	limit: number;
	page: number;
	pagingCounter: number;
	totalDocs: number;
	totalPages: number;
}
export interface Approver {
	order: number;
	officer_approvers: Admin[];
	approvers: string[];
	approved: number;
	reason: string;
	action_by?: User;
	action_at?: Date;
	shared_at?: Date;
	delegatee?: Admin;
}

export interface StageDto {
	name: string;
	translations: Translation;
	skippable: boolean;
	inform_candidate_to_resign: boolean;
	final_stage: boolean;
	joining_date_required: boolean;
	with_routing_doc: boolean;
	candidate_signature_required: boolean;
	initial_signature: boolean;
	final_approver_signature_required: boolean;
	action: string;
	on_site_candidate_signature: boolean;
	order: number;
	cc_stakeholders: boolean;
	bcc_stakeholders: boolean;
	cc_stakeholders_on_reject: boolean;
	allowed_joining_days: number[];
	stage_template?: string;
	offer_letters: string[];
	salary_scale_approvers: boolean;
	skip_candidate_action: boolean;
	all_approvers_signature_required: boolean;
	number_of_last_approvers_signature_required: number;
	salary_to_be_offered: boolean;
	custom_emails?: CustomEmail[];
	is_exportable: boolean;
	cc_stakeholders_emails: string[];
	cc_stakeholders_roles: string[];
	bcc_stakeholders_emails: string[];
	bcc_stakeholders_roles: string[];
	weighted_form_fields?: WeightedFormField[];
	selected_joining_dates?: SelectedDate[];
	use_as_variable?: boolean;
}
export interface BulkFeedbackUploadTemplate {
	bulk_back_to_stage: boolean;
	new_application_stage: string;
	current_application_stage: string;
	job_post: string;
	emails: string[];
}

export interface BulkFeedbackFileUploadCandidatesEmailListCheck {
	success: { email: string; message: string; job_application: string }[];
	failed: { key: string; emails: string[]; message: string }[];
}

export interface UnsuccessfullStagePayload {
	caused_by: string;
	rejection_reason: string;
	cc_stakeholders?: boolean;
	cc_stakeholders_dropdown?: string[];
	bcc_stakeholders?: boolean;
	bcc_stakeholders_dropdown?: string[];
	notify_candidate: boolean;
	cc_stakeholders_emails?: any[];
	cc_stakeholders_roles?: string[];
	bcc_stakeholders_emails?: string[];
	bcc_stakeholders_roles?: string[];
}

export interface IApproversLevels {
	recruiterCanConfirm: boolean;
	hiringManagerCanConfirm: boolean;
	agencyCanConfirm: boolean;
	candidateCanConfirm: boolean;
	officerCanConfirm: boolean;
}

export interface IInChargeLevels {
	uploadFromAgency: boolean;
	uploadFromCandidate: boolean;
	uploadFromHiringManager: boolean;
	uploadFromOfficer: boolean;
	uploadFromRecruiter: boolean;
}

export interface IJoiningDatesChanged {
	joiningDates: SelectedDate[];
	joiningDays: number[];
}

export interface WeightedFormItemPayload {
	_id: string;
	value: number;
	weight: number;
}

export interface WeightedFormField {
	weight: number;
	auto_calculated?: boolean;
	translations?: Translation;
	fieldLabel?: string;
	name?: string;
	value?: number;
	_id?: string;
	criteria_id?: string;
	criteria_fields?: CriteriaField[];
	editable?: boolean;
}

export interface WeightedFormAutoCalculatedFields {
	translations: Translation;
	name: string;
	key: string;
	_id: string;
	custom_options: WeightedFormAutoCalculatedFieldsOption[];
	with_configuration: boolean;
}
export interface WeightedFormAutoCalculatedFieldsOption {
	translations: Translation;
	name: string;
}

export interface CriteriaField {
	id: string;
	point: string;
}

export interface WeightedFormFieldValue {
	value: string | number;
	weight: string | number;
}

export interface SendByEmail {
	send_attachment: boolean;
	roles: string[];
	emails: string[];
	custom_email: string | null;
	officer_ids?: string[];
}
