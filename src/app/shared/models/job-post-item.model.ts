import { Admin } from './admin.model';
import { ExternalShare, ExtraDetails, Preferable, FieldsTranslations } from './job-post.model';
import { OrgStructure, Unit } from './org-structure';
import { Approver } from '@shared/models/approver.model';
import { Stage } from '@shared/models/stages.model';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { Agency } from './agency.model';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { User } from './user.model';
import { CreatedBy } from './created-by.model';
import { JobQuestionsGroup } from './job-questions.model';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { EditApprovalsModalResultData } from '@modules/v2/applicant-v2/applicant-actions/components/action-modals/edit-approvers-modal/edit-approvers-modal.model';
import { Params } from '@angular/router';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';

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
	created_at: Date;
	login_count: number;
	confirmed: boolean;
	org_structures: any[];
	stages_clone: Stage[];
	__v: number;
	reset_password_token: string;
}

export interface JobPostOrgStructure {
	_id: string;
	org_structure: string;
	unit: string;
}

export interface JobPostHiringManager {
	admins: Admin[];
	_id: string;
	unit_id: string;
}

export interface JobPostBusinessPartner {
	admins: Admin[];
	_id: string;
	unit_id?: string;
}

export interface JobPostBasicDetails {
	org_structure_units: Unit[];
	recruiters: Recruiter[];
	_id: string;
	approvers: Approver[];
	hiring_managers: JobPostHiringManager[];
	business_partners?: JobPostBusinessPartner[];
	title: string;
	org_structure: OrgStructure;
	budgeted: boolean;
	number_of_vacancies: number;
	requisition_type?: string;
	applicants_names?: string[];
	final_approvers?: Approver[];
}

export interface Status {
	_id: string;
	name: string;
	__v: number;
	created_at: Date;
	updated_at: Date;
	translations?: any;
}

export interface StatusHistory {
	_id: string;
	status: Status;
	cancellation_reason?: DropdownItem;
	by: Admin;
	at: Date;
	reason?: string;
	delegatee?: Admin;
}

export interface JobAction {
	key: string;
	label: string;
	labelAll: string;
	roles: string[];
	confirmationLabel: string;
	isVisible?: boolean;
}
export interface JobPost {
	views: number;
	deleted: boolean;
	_id: string;
	basic_details: JobPostBasicDetails;
	extra_details?: ExtraDetails;
	created_by: CreatedBy;
	status_history: StatusHistory[];
	created_at: Date;
	updated_at: Date;
	requisition_date?: Date;
	requested_by: Admin;
	publishing_date?: Date;
	published_by: Admin;
	closing_date?: Date;
	closed_by: Admin;
	job_post_number: number;
	applicants_count: number;
	__v: number;
	latest_status: StatusHistory;
	nominated_candidates: NominatedCandidate[];
	visible_to_jobseeker: boolean;
	stages_clone: Stage[];
	shared_with: SharedWith[];
	external_shares?: ExternalShare[];
	jobSelected?: boolean;
	closed_vacancies: number;
	last_stage?: Stage;
	questionnaires: JobQuestionsGroup[];
	current_approvers: {
		_id: string;
		first_name: string;
		full_name: string;
		last_name: string;
	}[];
	scoring_criteria_clone: SortingCriteriaModel[];
	scoring_criteria_size: number;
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
	};
	preferable: Preferable;

	translations: FieldsTranslations;
	suggested_by?: SuggestedBy;
	site_manager_approval: {
		_id: string;
		status: StatusHistory;
		site_manager: User;
	};
	is_pinned?: boolean;
	job_vacancy_approvers?: Approver[];
	current_job_vacancy_approvers?: Admin[];
	uploaded_applicants_count?: number;
	linkedin_integration?: JobPostLinkedInIntegration;
}

export interface JobPostLinkedInIntegration {
	job_post: string;
	status: string;
	at?: Date;
}

export interface SuggestedBy {
	at: Date;
	first_name?: string;
	full_name?: string;
	last_name?: string;
	middle_name?: string;
	type?: string;
	_id: string;
}

export interface EditJobPostEvent {
	jobPost: JobPost;
	requestJob?: boolean;
}

export interface SharedWith {
	agency: Agency;
	at: Date;
	_id: string;
}

export interface JobPostList {
	docs: JobPost[];
	page: number;
	totalDocs: number;
	limit: number;
	totalPages: number;
}

export interface JobCloseOptions extends JobRejectionOptions {
	closeJob?: boolean;
	send_email?: boolean;
	move_to_unsuccessful_stage?: boolean;
	notify_hiring_managers?: boolean;
	share_rejection_reason: boolean;
}
export interface JobRejectionOptions {
	caused_by?: string;
	rejection_reason?: string;
	cancellation_reason?: string;
	reason?: string;
}

export interface CloseJobPost {
	job_post_id: string;
	close_job_params: JobCloseOptions;
	move_to_unsuccessful?: boolean;
}

export interface BulkFeedbackEvent {
	filter: string;
	selected_stage: string;
	selection_criteria: string;
	range: { from: number; to: number };
	rejection_reason?: string;
	reason?: string;
	caused_by?: string;
	notify_candidate?: boolean;
	bulk_back_to_stage: boolean;
	file_upload_selected_applicants_ids?: string[];
	check_list_items_approvers?: EditApprovalsModalResultData;
	bcc_stakeholders?: string[];
	bcc_stakeholders_emails?: string[];
	bcc_stakeholders_roles?: string[];
	cc_stakeholders?: boolean;
	cc_stakeholders_emails?: string[];
	cc_stakeholders_roles?: string[];
	modal_ref?: NgbModalRef;
	limited_alignment?: boolean;
	share_rejection_reason?: boolean;
}

export interface BulkCvDownloadPayload {
	current_application_stage?: string;
	job_post: string;
	selected_applications: string[];
	all_applications: boolean;
	search_query: Params;
}
