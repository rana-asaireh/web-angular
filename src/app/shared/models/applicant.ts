import { Education } from '@shared/models/education.model';
import { Language } from '@shared/models/languages.model';
import { EducationLevel } from '@shared/models/education-levels.model';
import { City, Country } from '@shared/models/countries-and-cities.model';
import { WorkExperience } from '@shared/models/work-experience.model';
import { ProfileSkill } from '@shared/models/profile.model';
import { Tag } from '@shared/models/tag.model';
import { Admin, JobPostGETModel } from './job-post.model';
import { ApplicationPaymentState } from '@shared/constants/jobs';
import { Stage, StageAction, WeightedFormField } from './stages.model';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
import { DropdownListItem } from './dropdown-list-item.model';
import { InternalDatabaseFields } from './internal-database.model';
import { Currency } from './currency.model';
import { Gender } from './genders.model';
import { MaritalStatus } from './marital.model';
import { InterviewDetails, Interviewer, InterviewGETModel, Slot } from './interview.model';
import { PaginatedResponse } from './paginated.model';
import { Item } from './dropdown-values.model';
import { User } from './user.model';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { Translation } from '@shared/models/translations.model';
import { ApproversData, OnsiteInvitationModel } from '@shared/models/hiring-offer.model';
import { InviewsInvitation } from './inviews.model';
import { Rating } from './ratings.model';
import { SortingCriteriaModel } from './sorting-criteria.model';
import { ShlIntegrationItemResponse } from '@modules/v2/jobs-v2/shl-integration/models/shl.interface';
import { SalaryScaleUnit } from './salary-scale-units.model';

export interface JobSeeker {
	updated_at: Date;
	complete_step: number;
	completed: boolean;
	total_rating: number;
	login_count: number;
	deleted: boolean;
	type: string;
	_id: string;
	last_login_date: Date;
	summary: string;
	are_you_an_ex_employee: boolean;
	employee_id: string;
	years_of_experience: number;
	job_by_title: string;
	do_you_have_prior_work_experience: boolean;
	last_month_salary: number;
	highest_education: EducationLevel;
	gender: Gender;
	experience_level: Item;
	marital_status: MaritalStatus;
	profile_picture: string;
	profile_video: string;
	website: string;
	zip_code: string;
	address1: string;
	address2: string;
	facebook_url: string;
	linkedin_url: string;
	twitter_url: string;
	microsoft_teams_url: string;
	sector_experience: Item;
	job_title: string;
	functional_area: Item;
	current_country_of_residence: Country;
	current_city_of_residence: City;
	nationality: Country;
	driving_license: boolean;
	nationality_id: string;
	residency_id: string;
	visa_status: Item;
	first_name: string;
	middle_name: string;
	grandfather_name: string;
	last_name: string;
	full_name: string;
	email: string;
	cvs: any[];
	skills: ProfileSkill[];
	last_activity_date: Date;
	languages: Language[];
	work_experiences: WorkExperience[];
	education_information: Education[];
	certificates: any[];
	tags: Tag[];
	__v: number;
	confirmation_token?: any;
	date_of_birth: Date;
	mobile_number: string;
	expected_monthly_salary: number;
	expected_monthly_salary_to_sys_currency: number;
	ex_employee: boolean;
	prior_work_experience: boolean;
	confirmed: boolean;
	completed_at: Date;
	reset_password_sent_at: Date;
	reset_password_token: string;
	jssi: number;
	ratings: Rating[];
	folder?: string;
	score?: number;
	jobseekers_skills?: DropdownListItem[];
	national_id: string;
	registration_form: RegistrationForm;
	internal_database_fields?: InternalDatabaseFields;
	from_internal_database?: boolean;
	internal_data_hub_fields?: any;
	from_internal_data_hub?: boolean;
	created_at?: Date;
	preferred_currency?: Currency;
	home_address?: string;
	custom_fields?: any;
	country_of_issue: Item[];
	uploaded_by: UploadedBy;
	blacklisted: boolean;
	account_deleted: boolean;
	joining_date: Date;
	is_internal?: boolean;
	career_fair_events?: CareerFairEvents[];
}

export interface CareerFairEvents {
	_id?: string;
	career_fair_event?: string;
	field_of_study?: DropdownListItem;
}

export interface AgencyCandidate extends JobSeeker {
	uploaded_by_agency?: UploadedByAgency;
	sequential_id?: number;
	recruiter_response?: RecruiterResponse;
	cv_link?: string;
	field_of_study?: string;
	job_post?: string;
	application_reference_id?: string;
}

export interface RecruiterResponse {
	status: number;
	reason: string;
	by: string;
	at: Date;
}
export interface UploadedByAgency {
	at: string;
	from: string;
	is_internal: boolean;
	name: string;
	user: string;
}

export interface DocumentDetailRequested {
	by: string;
	at: number;
}

export interface DocumentDetailResponse {
	accepted: boolean;
	by: string;
	at: number;
	reason?: any;
}

export interface Document {
	path: string;
	uploaded_at: number;
}

export interface Detail {
	requested: DocumentDetailRequested;
	document?: Document;
	response?: DocumentDetailResponse;
}

export interface ListItem {
	_id: string;
	name: string;
	document?: boolean;
	details: Detail[];
}

export interface CurrentStage {
	_id: string;
	actions: StageAction[];
	comments: any[];
	stage: Stage;
	inviews_job: string;
	by: string;
	at: Date;
	stage_clone: Stage;
}

export interface Stage2 {
	_id: string;
	stage: any;
	actions: StageAction[];
	comments: any[];
	by: any;
	at: Date;
}

export interface ApprovedByJobSeeker {
	approved: number;
	shared_at: Date;
	joining_date: Date;
	pad_signature: string;
	signature_image: string;
	initial_pad_signature: string;
	initial_signature_image: string;
	reason?: string;
	action_at?: Date;
}

export interface JobOffer {
	_id: string;
	offer_file: string;
	approved_by_approvers: number;
	approved_by_jobseeker: ApprovedByJobSeeker;
	shared_with_approvers: boolean;
	shared_with_candidate: boolean;
	active_offer: boolean;
	stage: string;
	salary_to_be_offered?: number;
	approvers?: ApproversData[];
	onsite_invitation?: OnsiteInvitationModel;
}

export interface Applicant {
	deleted: boolean;
	_id: string;
	jobseeker: JobSeeker;
	job_post: JobPostGETModel;
	job_seeker_cv?: any;
	current_stage: CurrentStage;
	scoring_criteria_percentage: number;
	scoring_criteria: SortingCriteriaModel[];
	process_logs: Stage2[];
	stages?: Stage2[];
	shared: any[];
	shared_with?: SharedWithAgency;
	created_at: Date;
	updated_at: Date;
	job_offers?: JobOffer[];
	__v: number;
	by?: any[];
	uploaded_by?: UploadedBy;
	rank?: number;
	questionnaires: JobQuestionsGroup[];
	selected?: boolean;
	interview_slot?: Slot | string;
	interview?: { _id: string; interviewers: Interviewer[]; evaluation: { score: number; submitted: boolean }[] };
	interview_object?: InterviewGETModel;
	interview_slot_object?: Slot;
	approvers: ApproversData[];
	approver?: JobSeeker;
	joining_date?: Date;
	team_feed_count: number;
	rating_count: number;
	documents_count: number;
	inviews_invitations: InviewsInvitation[];
	interview_suggested_dates: [{ dates: Date[]; by: string; timezone: string; stage: string; _id: string }];
	interview_type: string;
	org_structure?: string;
	recruiter?: string[];
	shared_status?: SharedStatus;
	uploaded_by_agency?: UploadedByAgency;
	matching_score?: number;
	next_application?: string;
	previous_application?: string;
	interviews?: InterviewGETModel[];
	documents?: ApplicantDocument[];
	application_reference_id?: string;
	payment_state?: ApplicationPaymentState;
	total_score?: number;
	shl_integration?: ShlIntegrationItemResponse[];
	on_hold?: OnHold;
	advanced_matching_score: AdvancedMatchingScore;
	salary_scale_units: SalaryScaleUnit[];
	psychometric_assessment_score?: number;
	application_status?: string;
}

export interface SharedWithAgency {
	agency: string;
	name: string;
	shared_stage: string;
	at: Date;
}

export interface AdvancedMatchingScore {
	total_score: number;
	educations_score: number;
	work_experiences_score: number;
	skills_score: number;
	overall_score_reason: string;
	translations?: Translation;
}

export interface OnHold {
	active: boolean;
	reason?: string;
}
export interface UploadedBy {
	user: string;
	at: Date;
	name: string;
	from: string;
	source: string;
}

export interface Applicants {
	docs: Applicant[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter?: number;
	hasPrevPage?: boolean;
	hasNextPage?: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface ApplicantsWeightedForm extends PaginatedResponse {
	docs: ApplicantWeightedForm[];
}

export interface AgencyCandidates {
	docs: AgencyCandidate[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter?: number;
	hasPrevPage?: boolean;
	hasNextPage?: boolean;
	prevPage?: any;
	nextPage?: any;
}
export interface JobSeekers {
	docs: JobSeeker[];
	totalDocs: number;
	limit: number;
	totalPages: number;
	page: number;
	pagingCounter?: number;
	hasPrevPage?: boolean;
	hasNextPage?: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface SelectionAction {
	key: string;
	label: string;
	icon?: string;
	roles: string[];
	permissions?: string[];
	showConfirmationDialog?: boolean;
	showRejectDialog?: boolean;
	confirmationLabel?: string;
}

export interface InterviewSlots extends PaginatedResponse {
	docs: InterviewGETModel[];
}
export interface InterviewSlot {
	_id: string;
	time_slots: Date[];
	applications: [{ time: string; application: string }];
	job_post: JobPostGETModel;
	stage: string;
	interview: any;
	start_from: string;
	ends_at: string;
	created_by: string;
	timezone: string;
}

export interface InterviewSlotGET {
	_id: string;
	start_from: string;
	ends_at: string;
	time_slots: string[];
	applications: [{ time: string; jobseeker: string }];
	interviewers: Interviewer[];
	details: InterviewDetails;
	timezone: string;
	created_by: string;
	evaluation_form: string;
	status?: number;
}
export interface ApplicantDocument {
	_id: string;
	name: string;
	file: string;
	created_at: Date;
	created_by: User;
	roles: string;
	translations: Translation;
	updated_at: Date;
	status: number;
	is_deletable: boolean;
}

export interface InterviewerInfo {
	interviewer: {
		_id: string;
		type: string;
		full_name: string;
	};
}

export interface sharedApplication {
	reason: string;
	accepted?: boolean;
	by?: string;
	at: string;
	stage: string;
	shared_at: string;
}

export interface SharedStatus {
	accepted?: boolean;
	shared_at: Date;
	at?: Date;
	stage: Stage[];
	reason?: string;
	by: string;
	delegatee?: Admin;
}
export type sharedApplicant = Omit<Applicant, 'current_stage' | 'shared_status'> & {
	current_stage: Omit<CurrentStage, 'stage'> & { stage: string };
	shared_status: Omit<SharedStatus, 'stage'> & { stage: Stage };
};

export interface BulkBodyModel {
	action?: string;
	currentJobId?: string;
	company_id?: string;
	selected_fields?: string[];
	selected_check_list?: string[];
	selectedJobId?: string;
	canApplyCandidatesToJob?: boolean;
	selectedApplicantsIds: string[];
	allPagesSelected?: boolean;
	type?: BULK_SHORTLIST_PAGES_TYPE;
	search_query?: { [key: string]: string | boolean | number | undefined };
}

export enum BULK_SHORTLIST_PAGES_TYPE {
	CANDIDATE_SEARCH = 'candidate_search',
	JOB_APPLICATIONS = 'job_applications',
	SUGGESTED_CANDIDATES = 'suggested_candidates',
}

export type UploadCandidateCVForJobResponse = { jobseeker: string; job_application: string };

export interface ApplicantWeightedForm {
	_id: string;
	jobseeker: JobSeeker;
	sector: string;
	department: string;
	section: string;
	division: string;
	weighted_form_fields: WeightedFormFieldsItem;
	total_score: number;
}

export interface WeightedFormFieldsItem {
	_id: string;
	job_application: string;
	stage: string;
	weighted_form_fields: WeightedFormField[];
	created_at: string;
	updated_at: string;
}
