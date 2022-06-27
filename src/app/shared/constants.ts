import { Pagination } from './models/pagination.model';
import { TimeZones } from './models/time-zone.modle';

// constants example
export const USER_STATUS = {
	ACTIVE: 'ACTIVE',
	DISABLED: 'DISABLED',
};

export const SURVEY_USER_ROLES_OPTIONS = {
	AGENCY: 'Agency',
	HIRING_MANAGER: 'Hiring Manager',
	OFFICER: 'Officer',
	CANDIDATE: 'Candidate',
	RECRUITER: 'Recruiter',
};

export const ADMIN_ROLES = {
	JOB_EXTRA_FIELDS_LIST: 'job_extra_fields_list',
	JOB_EXTRA_FIELDS_CREATE: 'job_extra_fields_create',
	JOB_EXTRA_FIELDS_UPDATE: 'job_extra_fields_update',
	JOB_EXTRA_FIELDS_DELETE: 'job_extra_fields_delete',
	EXPORTABLE_FIELDS_LIST: 'exportableFields_list',
	EXPORTABLE_FIELDS_CREATE: 'exportableFields_create',
	EXPORTABLE_FIELDS_UPDATE: 'exportableFields_update',
	EXPORTABLE_FIELDS_DELETE: 'exportableFields_delete',
	ADMINS_LIST: 'admins_list',
	ADMINS_UPDATE: 'admins_update',
	ADMINS_CREATE: 'admins_create',
	ADMINS_DELETE: 'admins_delete',
	ROLES_LIST: 'roles_list',
	ROLES_DELETE: 'roles_delete',
	ROLES_CREATE: 'roles_create',
	ROLES_UPDATE: 'roles_update',
	SUPER_ADMIN: 'super_admin',
	ORG_STRUCTURE_LIST: 'orgStructures_list',
	ORG_STRUCTURE_GET: 'orgStructures_get',
	ORG_STRUCTURE_CREATE: 'orgStructures_create',
	ORG_STRUCTURE_UPDATE: 'orgStructures_update',
	ORG_STRUCTURE_DELETE: 'orgStructures_delete',
	EVALUATION_FORM_LIST: 'evaluationForms_list',
	EVALUATION_FORM_CREATE: 'evaluationForms_create',
	EVALUATION_FORM_UPDATE: 'evaluationForms_update',
	EVALUATION_FORM_DELETE: 'evaluationForms_delete',
	EVALUATION_FORM_THEME_LIST: 'evaluationFormThemes_list',
	EVALUATION_FORM_THEME_CREATE: 'evaluationFormThemes_create',
	EVALUATION_FORM_THEME_UPDATE: 'evaluationFormThemes_update',
	EVALUATION_FORM_THEME_DELETE: 'evaluationFormThemes_delete',
	SURVEY_LIST: 'survey_list',
	SURVEY_CREATE: 'survey_create',
	SURVEY_UPDATE: 'survey_update',
	SURVEY_DELETE: 'survey_delete',
	SURVEY_THEME_LIST: 'surveyThemes_list',
	SURVEY_THEME_CREATE: 'surveyThemes_create',
	SURVEY_THEME_UPDATE: 'surveyThemes_update',
	SURVEY_THEME_DELETE: 'surveyThemes_delete',
	SURVEY_LAYOUTS_LIST: 'survey_layouts_list',
	SURVEY_LAYOUTS_CREATE: 'survey_layouts_create',
	SURVEY_LAYOUTS_UPDATE: 'survey_layouts_update',
	SURVEY_LAYOUTS_DELETE: 'survey_layouts_delete',
	OFFER_LETTER_LIST: 'offerLetter_list',
	ROUTING_DOC_LIST: 'routingDoc_list',
	ROUTING_DOC_CREATE: 'routingDoc_create',
	ROUTING_DOC_DELETE: 'routingDoc_delete',
	ROUTING_DOC_UPDATE: 'routingDoc_update',
	INTERNAL_BENCHMARK_LIST: 'internalBenchmark_list',
	INTERNAL_BENCHMARK_DELETE: 'internalBenchmark_delete',
	INTERNAL_BENCHMARK_IMPORT: 'internalBenchmark_import',
	OFFER_LETTER_CREATE: 'offerLetter_create',
	OFFER_LETTER_UPDATE: 'offerLetter_update',
	OFFER_LETTER_DELETE: 'offerLetter_delete',
	OFFER_REQUISITION_CREATE: 'offerRequisition_create',
	// ORG_STRUCTURES_UNIT_LIST: 'orgStructureUnits_list',
	// ORG_STRUCTURES_UNIT_GET: 'orgStructureUnits_get',
	// ORG_STRUCTURES_UNIT_UPDATE: 'orgStructureUnits_update',
	// ORG_STRUCTURES_UNIT_DELETE: 'orgStructureUnits_delete',
	SALARY_SCALE_LEVEL_LIST: 'salaryScaleLevels_list',
	SALARY_SCALE_LEVEL_UPDATE: 'salaryScaleLevel_upsert',
	JOB_TEMPLATES_LIST: 'jobTemplates_list',
	JOB_TEMPLATES_CREATE: 'jobTemplates_create',
	JOB_TEMPLATES_UPDATE: 'jobTemplates_update',
	JOB_TEMPLATES_DELETE: 'jobTemplates_delete',
	EMAIL_TEMPLATES_LIST: 'emailTemplates_list',
	EMAIL_TEMPLATES_UPDATE: 'emailTemplates_update',
	EMAIL_TEMPLATES_RESET: 'emailTemplates_reset',
	JOB_APPLICATION_LIST: 'jobApplication_list',
	JOB_APPLICATION_ADD_TAG: 'jobApplication_add_tag',
	JOB_APPLICATION_SHOW_PROFILE: 'jobApplication_show_profile',
	JOB_APPLICATION_PROFILE_VIDEO: 'jobApplication_profile_video',
	JOB_APPLICATION_SHOW_JOB_DETAILS: 'jobApplication_show_job_Details',
	JOB_APPLICATION_SHOW_CV: 'jobApplication_show_cv',
	JOB_APPLICATION_RATE_APPLICANT: 'jobApplication_rate_applicant',
	JOB_APPLICATION_SHOW_APPLICANT_HISTORY: 'jobApplication_show_applicant_history',
	JOB_APPLICATION_REJECT_APPLICANT: 'jobApplication_reject_applicant',
	JOB_APPLICATION_SHOW_APPLICANT_CV: 'show_applicant_cv',
	JOB_APPLICATION_SHARE_WITH_AGENCY: 'share_to_agency',
	JOB_APPLICATION_APPLY_APPLICANT: 'apply_applicant',
	SECTORS_DELETE: 'sectors_delete',
	SECTORS_UPDATE: 'sectors_update',
	SECTORS_CREATE: 'sectors_create',
	BENEFITS_DELETE: 'benefits_delete',
	BENEFITS_UPDATE: 'benefits_update',
	BENEFITS_CREATE: 'benefits_create',
	EDUCATIONAL_LEVELS_DELETE: 'educationalLevels_delete',
	EDUCATIONAL_LEVELS_UPDATE: 'educationalLevels_update',
	EDUCATIONAL_LEVELS_CREATE: 'educationalLevels_create',
	EXPERIENCE_LEVELS_DELETE: 'experienceLevels_delete',
	EXPERIENCE_LEVELS_UPDATE: 'experienceLevels_update',
	EXPERIENCE_LEVELS_CREATE: 'experienceLevels_create',
	FUNCTIONAL_AREAS_DELETE: 'functionalAreas_delete',
	FUNCTIONAL_AREAS_UPDATE: 'functionalAreas_update',
	FUNCTIONAL_AREAS_CREATE: 'functionalAreas_create',
	COUNTRIES_DELETE: 'countries_delete',
	COUNTRIES_UPDATE: 'countries_update',
	COUNTRIES_CREATE: 'countries_create',
	CITIES_DELETE: 'cities_delete',
	CITIES_UPDATE: 'cities_update',
	CITIES_CREATE: 'cities_create',
	UNIVERSITIES_DELETE: 'universities_delete',
	UNIVERSITIES_UPDATE: 'universities_update',
	UNIVERSITIES_CREATE: 'universities_create',
	DEPARTMENTS_DELETE: 'departments_delete',
	DEPARTMENTS_UPDATE: 'departments_update',
	DEPARTMENTS_CREATE: 'departments_create',
	JOB_TYPES_DELETE: 'jobTypes_delete',
	JOB_TYPES_UPDATE: 'jobTypes_update',
	JOB_TYPES_CREATE: 'jobTypes_create',
	LANGUAGES_DELETE: 'languages_delete',
	LANGUAGES_UPDATE: 'languages_update',
	LANGUAGES_CREATE: 'languages_create',
	GENDER_DELETE: 'gender_delete',
	GENDER_UPDATE: 'gender_update',
	GENDER_CREATE: 'gender_create',
	SKILLS_DELETE: 'skills_delete',
	SKILLS_UPDATE: 'skills_update',
	SKILLS_CREATE: 'skills_create',
	MARITAL_DELETE: 'maritalStatuses_delete',
	MARITAL_UPDATE: 'maritalStatuses_update',
	MARITAL_CREATE: 'maritalStatuses_create',
	VISA_STATUSES_DELETE: 'visaStatuses_delete',
	VISA_STATUSES_UPDATE: 'visaStatuses_update',
	VISA_STATUSES_CREATE: 'visaStatuses_create',
	STUDY_MAJORS_DELETE: 'studyMajors_delete',
	STUDY_MAJORS_UPDATE: 'studyMajors_update',
	STUDY_MAJORS_CREATE: 'studyMajors_create',
	THEME_SETTINGS_LIST: 'themeSettings_list',
	THEME_SETTINGS_UPDATE: 'themeSettings_create_update',
	FOLDERS_LIST: 'folders_list',
	FOLDERS_CREATE: 'folders_create',
	FOLDERS_UPDATE: 'folders_update',
	FOLDERS_DELETE: 'folders_delete',
	FOLDERS_ADD_TO_FOLDER: 'folders_add_to_folder',
	FOLDERS_REMOVE_FROM_FOLDER: 'remove_from_folder',
	SALARY_RANGE_LIST: 'salaryRange_list',
	SALARY_RANGE_CREATE: 'salaryRange_create',
	SALARY_RANGE_UPDATE: 'salaryRange_update',
	SALARY_RANGE_DELETE: 'salaryRange_delete',
	SALARY_SCALE_UNITS_LIST: 'salaryScaleUnits_list',
	SALARY_SCALE_UNITS_CREATE: 'salaryScaleUnits_create',
	SALARY_SCALE_UNITS_UPDATE: 'salaryScaleUnits_update',
	SALARY_SCALE_UNITS_DELETE: 'salaryScaleUnits_delete',
	JOB_POST_TAB_VIEW: 'jobPost_tab_view',
	JOB_POST_LIST: 'jobPost_list',
	JOB_POST_DETAILS: 'jobPost_details',
	JOB_POST_CREATE: 'jobPost_create',
	JOB_POST_UPDATE: 'jobPost_update',
	JOB_POST_DELETE: 'jobPost_delete',
	JOB_POST_REQUEST_JOB: 'jobPost_request',
	JOB_POST_CLOSE: 'jobPost_close',
	JOB_POST_CANCEL: 'jobPost_cancel',
	JOB_POST_ON_HOLD: 'jobPost_on_hold',
	JOB_POST_PUBLISH: 'jobPost_publish',
	JOB_POST_APPROVE: 'jobPost_Approve',
	JOB_POST_CHANGE_HIRING_MANAGERS: 'jobPost_change_hiring_managers',
	JOB_POST_CHANGE_APPROVERS: 'jobPost_change_approvers',
	JOB_POST_CHANGE_RECRUITERS: 'jobPost_change_recruiters',
	JOB_POST_SUGGESTED_CANDIDATES: 'jobPost_suggested_candidates',
	JOB_POST_ANALYTICS: 'jobPost_analytics',
	JOB_REQUEST_LIMIT_UPDATE: 'jobPost_requestLimit_update',
	PERMISSIONS_LIST: 'permissions_list',
	JOB_APPLICATION_STAGES_CONTROL: 'jobApplication_stages_control',
	JOB_APPLICATION_HIRING_PROCESS: 'jobApplication_hiring_process',
	JOB_APPLICATION_UPLOAD_CV: 'jobApplication_upload_cv',
	JOB_APPLICATION_VIEW_DOCUMENTS: 'jobApplication_view_documents',
	JOB_APPLICATION_RANK: 'jobApplication_rank',
	JOB_APPLICATION_SKIP_STAGES: 'jobApplication_skip_stage',
	JOB_APPLICATION_SKIP_BULK_FEEDBACK_STAGE: 'jobApplication_skip_bulk_feedback_stage',
	JOB_APPLICATION_DOWNLOAD_PROFILE: 'download_profile',
	JOB_APPLICATION_EXPORT: 'jobApplication_export',
	JOB_APPLICATION_MOVE_CANDIDATE_TO_NEXT_STAGE: 'jobApplication_move_candidate_to_next_stage',
	CANDIDATE_SEARCH_LIST: 'candidateSearch_list',
	CANDIDATE_SEARCH_APPLY: 'candidateSearch_apply',
	CANDIDATE_INTERVIEW_SLOT_UPDATE: 'candidateInterviewSlot_update',
	SALARY_BENEFITS_LIST: 'jobBenefits_list',
	SALARY_BENEFITS_CREATE: 'jobBenefits_create',
	SALARY_BENEFITS_UPDATE: 'jobBenefits_update',
	SALARY_BENEFITS_DELETE: 'jobBenefits_delete',
	SALARY_BENEFITS_COMBINED: 'jobBenefits_combined',
	STAGE_BUILDER_CREATE: 'stageBuilder_create',
	STAGE_BUILDER_UPDATE: 'stageBuilder_update',
	STAGE_BUILDER_DELETE: 'stageBuilder_delete',
	STAGE_BUILDER_LIST: 'stageBuilder_forJobPost',
	DICTIONARY_SYNC: 'dictionary_sync',
	DICTIONARY_LIST: 'dictionary_list',
	DICTIONARY_CREATE: 'dictionary_create',
	DICTIONARY_UPDATE: 'dictionary_update',
	DICTIONARY_DELETE: 'dictionary_delete',
	AGENCY_CREATE: 'agencies_create',
	AGENCY_UPDATE: 'agencies_update',
	AGENCY_DELETE: 'agencies_delete',
	AGENCY_LIST: 'agencies_list',
	AGENCY_EMPLOYEE_CREATE: 'agencies_employees_create',
	AGENCY_EMPLOYEE_UPDATE: 'agencies_employees_update',
	AGENCY_EMPLOYEE_DELETE: 'agencies_employees_delete',
	AGENCY_EMPLOYEE_LIST: 'agencies_employees_list',
	AGENCY_DOCUMENTS_CREATE: 'agencies_documents_create',
	AGENCY_DOCUMENTS_UPDATE: 'agencies_documents_update',
	AGENCY_DOCUMENTS_DELETE: 'agencies_documents_delete',
	AGENCY_DOCUMENTS_LIST: 'agencies_documents_list',
	AGENCY_SHARED_APPLICATIONS: 'agencies_shared_applications',
	LOCATIONS_UPDATE: 'locations_update',
	LOCATIONS_DELETE: 'locations_delete',
	LOCATIONS_CREATE: 'locations_create',
	QUESTIONNAIRE_LIST: 'questionnaire_list',
	QUESTIONNAIRE_CREATE: 'questionnaire_create',
	QUESTIONNAIRE_DELETE: 'questionnaire_delete',
	QUESTIONNAIRE_UPDATE: 'questionnaire_update',
	HIRING_TYPES_LIST: 'hiringTypes_list',
	HIRING_TYPES_CREATE: 'hiringTypes_create',
	HIRING_TYPES_DELETE: 'hiringTypes_delete',
	HIRING_TYPES_UPDATE: 'hiringTypes_update',
	HIRING_SOURCES_LIST: 'hiringSources_list',
	HIRING_SOURCES_CREATE: 'hiringSources_create',
	HIRING_SOURCES_DELETE: 'hiringSources_delete',
	HIRING_SOURCES_UPDATE: 'hiringSources_update',
	VISA_MANAGEMENT_LIST: 'visaManagement_list',
	VISA_MANAGEMENT_CREATE: 'visaManagement_create',
	VISA_MANAGEMENT_UPDATE: 'visaManagement_update',
	VISA_MANAGEMENT_DELETE: 'visaManagement_delete',
	JOP_POSTS_BULK_IMPORT: 'import_job_posts',
	WEBSITE_SETTINGS_CREATE_UPDATE: 'websiteSettings_create_update',
	EVALUATION_FORM_LAYOUTS_LIST: 'evaluation_form_layouts_list',
	EVALUATION_FORM_LAYOUTS_CREATE: 'evaluation_form_layouts_create',
	EVALUATION_FORM_LAYOUTS_UPDATE: 'evaluation_form_layouts_update',
	EVALUATION_FORM_LAYOUTS_DELETE: 'evaluation_form_layouts_delete',
	JOB_POST_SHARE: 'jobPost_share',
	SLA_REMINDER_LIST: 'slaReminders_list',
	SLA_REMINDER_CREATE: 'slaReminders_create',
	SLA_REMINDER_UPDATE: 'slaReminders_update',
	SLA_REMINDER_DELETE: 'slaReminders_delete',
	DROPDOWN_CREATE: 'dropdowns_create',
	DROPDOWN_UPDATE: 'dropdowns_update',
	DROPDOWN_DELETE: 'dropdowns_delete',
	DROPDOWN_LIST: 'dropdowns_list',
	AGE_GROUPS_CREATE: 'ageGroups_create',
	AGE_GROUPS_UPDATE: 'ageGroups_update',
	AGE_GROUPS_DELETE: 'ageGroups_delete',
	CERTIFICATIONS_CREATE: 'certifications_create',
	CERTIFICATIONS_UPDATE: 'certifications_update',
	CERTIFICATIONS_DELETE: 'certifications_delete',
	REGISTRATION_FORM_CREATE: 'registrationForm_create',
	REGISTRATION_FORM_UPDATE: 'registrationForm_update',
	REGISTRATION_FORM_DELETE: 'registrationForm_delete',
	REGISTRATION_FORM_LIST: '',
	REGISTRATION_FORM_FIELD_CREATE: 'formField_create',
	REGISTRATION_FORM_FIELD_UPDATE: 'formField_update',
	REGISTRATION_FORM_FIELD_DELETE: 'formField_delete',
	REGISTRATION_FORM_FIELD_LIST: 'formField_list',
	INTERNAL_DATABASE_CONVERT: 'candidate_convert',
	DYNAMIC_DOCUMENT_LIST: 'dynamicDocuments_list',
	DYNAMIC_DOCUMENT_CREATE: 'dynamicDocuments_create',
	DYNAMIC_DOCUMENT_UPDATE: 'dynamicDocuments_update',
	DYNAMIC_DOCUMENT_DELETE: 'dynamicDocuments_delete',
	DASHBOARD_VIEW: 'dashboard_view',
	DASHBOARD_FILTER_CONTROL: 'dashboard_filter_control',
	NOTICE_PERIODS_CREATE: 'noticePeriods_create',
	NOTICE_PERIODS_UPDATE: 'noticePeriods_update',
	NOTICE_PERIODS_DELETE: 'noticePeriods_delete',
	JOB_POST_REPORT: 'jobPost_report',
	JOB_APPLICATION_UPDATE_APPROVERS: 'jobApplication_update_approvers',
	SCORING_CRITERIA: 'scoringCriteria',
	HOSPITAL_LIST: 'hospital_list',
	HOSPITAL_CREATE: 'hospital_create',
	HOSPITAL_UPDATE: 'hospital_update',
	HOSPITAL_DELETE: 'hospital_delete',
	ASSESSMENTS_LIST: 'assessments_list',
	ASSESSMENTS_CREATE: 'assessments_create',
	ASSESSMENTS_UPDATE: 'assessments_update',
	ASSESSMENTS_DELETE: 'assessments_delete',
};

export function getPaginationInitials(): Pagination {
	return {
		page: 1,
		pageSize: 10,
		collectionSize: 1,
		maxSize: 100,
	};
}

export const REQUEST_STATUS = {
	PENDING: 'pending',
	DONE: 'done',
};

export const PHONE_INPUT_INITIALS = {
	separateDialCode: false,
	preferredCountries: ['AE', 'AC'],
	selectFirstCountry: false,
	phoneValidation: true,
	enableAutoCountrySelect: true,
	enablePlaceholder: true,
	searchCountryFlag: true,
};

export const COLORS = {
	primary: '--primary',
	secondary: '--secondary',
	headings: '--headings',
	bodyColor: '--body-color',
};

export const DEFAULT_USER_LOGO_CLASS = 'person_outline';

export const LANGUAGE = {
	AR: 'ar',
	EN: 'en',
};

export const DROPDOWN_VALUES_SECTIONS_ROUTES = {
	JOB_SEEKER: 'job-seeker',
	JOB_POST: 'job-post',
};
export const DROPDOWN_VALUES_SECTION_TYPES = {
	JOB_SEEKER: 'job_seeker',
	JOB_POST: 'job_post',
	JOB_POST_ENABLED: 'job_post_enabled',
	JOB_SEEKER_ENABLED: 'job_seeker_enabled',
	INTERNAL_DATABASE: 'internal_database',
};
export const USER_TYPES = {
	ADMIN: 'Admin',
	JOB_SEEKER: 'Jobseeker',
	AGENCY: 'Agency',
	SYSTEM: 'SystemUser',
	OFFICER: 'Officer',
};
export const GRADES = [4, 5, 7, 100];
export const TOAST_DEFAULT_DELAY = 5000;
export const REDIRECT_AFTER_TIME = 1000;

// max file upload size in MB
export const FILE_MAX_SIZE = 10;

export enum OFFER_REQUISITION_TYPE {
	ORGANIZATION = 'org',
	FIXED = 'fixed',
}

export const FIXED_ROLES = {
	hiring_manager: {
		name: 'Hiring Manager',
		permissions: [],
		fixed: true,
		key: 'hiring_manager',
	},
	recruiter: {
		name: 'Recruiter',
		permissions: [],
		fixed: true,
		key: 'recruiter',
	},
	interviewer: {
		name: 'Interviewer',
		permissions: [],
		fixed: true,
		key: 'interviewer',
	},
	super_admin: {
		name: 'Super Admin',
		permissions: [],
		fixed: true,
		key: 'super_admin',
	},
	approver: {
		name: 'Approver',
		permissions: [],
		fixed: true,
		key: 'approver',
	},
	officer: {
		name: 'Onboarding officer',
		permissions: [],
		fixed: true,
		key: 'onboarding_officer',
	},
};

export const FIXED_ROLES_KEYS = {
	HIRING_MANAGER: 'hiring_manager',
	RECRUITER: 'recruiter',
	INTERVIEWER: 'interviewer',
	SUPER_ADMIN: 'super_admin',
	APPROVER: 'approver',
	OFFICER: 'onboarding_officer',
};

export const APPLICATION_STAGES = {
	APPLICATION: 'Applications',
	APPLIED: 'Applied',
	REVIEWED: 'Reviewed',
	SHORTLISTED: 'Shortlisted',
	SHARED: 'Shared',
	INTERVIEW: 'Interview',
	TEST: 'Test',
	SELECTED: 'Selected',
	UNDER: 'Under Offer',
	HIRED: 'Hired',
	ON: 'On Boarding',
	UNSUCCESSFUL: 'Unsuccessful',
	JUNK: 'Junk',
};

export const INTERVIEW_TIME_TYPE = {
	FIXED: 'fixed',
	CALENDER: 'calender',
};

export const INTERVIEW_CHANNEL = { ONLINE: 'Online', FACE_TO_FACE: 'Face to Face' };

export const STAGE_ACTIONS = {
	APPLIED: 'applied',
	REVIEWED: 'reviewed',
	SHORTLISTED: 'shortlisted',
	SHARED: 'shared',
	INTERVIEW: 'Interview',
	TEST: 'test',
	CHECKLIST_WITH_UPLOAD: 'checklist_with_upload',
	OFFER_CYCLE: 'offer_cycle',
	HIRED: 'hired',
	MEDICAL_PROCESS_CHECKLIST: 'medical_process_checklist',
	VISA_APPLICATION_PROCESS_CHECKLIST: 'visa_application_process_checklist',
	UNSUCCESSFUL: 'unsuccessful',
	JUNK: 'junk',
	PROFILE_APPROVAL: 'profile_approval',
	BOARDING_LIST: 'boarding_list',
	ASSESSMENT: 'assessment',
};

export const STAGE_FIXED_NAMES = {
	APPLIED: 'Applied',
	REVIEWED: 'Reviewed',
	SHARED: 'Shared',
	INTERVIEW: 'Interview',
	UNSUCCESSFUL: 'Unsuccessful',
	JUNK: 'Junk',
};

export const DAYS_OF_WEEK = [
	'others.sunday',
	'others.monday',
	'others.tuesday',
	'others.wednesday',
	'others.thursday',
	'others.friday',
	'others.saturday',
];

export const JOB_POST_ITEM_ACTIONS = {
	CREATE_JOB: 'create_job',
	REQUEST_JOB: 'request_job',
	RE_REQUEST_JOB: 're_request_job',
	DELETE_JOB: 'delete_job',
	MODIFY_JOB: 'modify_job',
	DETAILS: 'details',
	RECEIVE_DETAILS: 'receive_details',
	PUT_ON_HOLD: 'put_on_hold',
	CANCEL_JOB: 'cancel_job',
	CLOSE_JOB: 'close_job',
	RE_OPEN_JOB: 're_open_job',
	PUBLISH_JOB: 'publish_job',
	APPROVE_JOB: 'approve_job',
	REJECT_JOB: 'reject_job',
	SHARE_TO_AGENCY: 'share_to_agency',
	COPY_JOB_POST: 'copy_job_post',
	SHARE_WITH_JOB_PROVIDER: 'share_with_job_provider',
	EXPORT_JOB: 'export_job',
	EXPORT_APPLICATIONS: 'export_applications',
	GENERATE_REPORT: 'generate_report',
};

export const SEARCH_BAR_FILTER_OPTIONS = [
	{ id: 1, key: 'all', value: 'all' },
	{ id: 2, key: 'active', value: 'active' },
	{ id: 3, key: 'deleted', value: 'deleted' },
];

export const INTERVIEW_DURATIONS_CUSTOM = 'custom';

export const CHECKLIST_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	CONFIRMED: 'confirmed',
};

export const CHECKLIST_STATUS_CODE = {
	PENDING: 2,
	ACCEPTED: 1,
	REJECTED: 0,
	CONFIRMED: 4,
};

export const SALARY_BENEFITS_TYPES = {
	FREE_TEXT: 'free_text',
	PERCENTAGE: 'percentage',
	AMOUNT: 'amount',
	COMBINED: 'combined',
};

export const SALARY_BENEFITS_VALUES = {
	PERCENTAGE: 1,
	AMOUNT: 2,
	FREE_TEXT: 3,
	COMBINED: 4,
};
export const SALARY_TO_BE_OFFERED = 'salary_to_be_offered';

export const IN_CHARGE = {
	RECRUITER: 'Recruiter',
	AGENCY: 'Agency',
	CANDIDATE: 'Candidate',
	OFFICER: 'Officer',
};
export const SUPPRESS_ERRORS_FLAG = 'suppressErrors';

export const STAGE_ORDER = {
	UNSUCCESSFUL: 1000,
	JUNK: 2000,
	SUCCESSFUL: 999,
};

export const MEETING_LINK_TYPES = {
	ZOOM: 'Zoom',
	MICROSOFT_TEAMS: 'Microsoft Teams',
	GOOGLE_MEET: 'Google Meet',
	OTHER: 'Other',
};

export const COMPOSITE = 'composite';

export const INPUT_BUILDER_TYPES = {
	TEXT_INPUT: 'text_input',
	FREE_TEXT: 'free_text',
	MULTIPLE_CHOICES: 'multiple_choices',
	SINGLE_CHOICES: 'single_choices',
	DROPDOWN_VALUES: 'dropdown_values',
	DROPDOWN_LIST: 'dropdown_list',
	UPLOAD: 'upload',
	DATE: 'date',
	PHONE: 'phone',
};

export const EXTENDED_INPUT_BUILDER_TYPES = {
	SLIDER: 'slider',
	DATE_RANGE: 'date_range',
};

export const SLIDER_INITIAL_VALUES = {
	MIN: 0,
	MAX: 10000,
};

export const INPUT_DEPENDENCY_ACTIONS = {
	DISABLE: 'disable',
	ENABLE: 'enable',
	OPTIONAL: 'optional',
	REQUIRED: 'required',
	HIDE: 'hide',
	SHOW: 'show',
	SET_VALUE: 'set_value',
	GREATER_THAN: 'greater_than',
	LESS_THAN: 'less_than',
	MAX_IS_AFFECTING: 'max_is_affecting',
};

export const INPUT_DEPENDENCY_CONDITIONS = {
	HAS_VALUE: 'has_value',
	VALUE_EQUAL: 'value_equal',
	TWO_INPUTS_EQUALS_VALUE: 'two_inputs_equals_value',
	TWO_INPUTS_SAME_VALUE: 'two_inputs_same_value',
};

export const INPUT_BUILDER_INPUTS_ICONS = {
	text_input: 'description',
	date: 'event_available',
	upload: 'upload_file',
	composite: 'widgets',
	phone: 'phone_in_talk',
	single_choices: 'radio_button_checked',
	dropdown_values: 'list_alt',
	dropdown_list: 'list_alt',
	free_text: 'text_snippet',
	multiple_choices: 'library_add_check',
};

export enum DROPDOWN_VALUES {
	SECTORS = 'sectors',
	FUNCTIONAL_AREAS = 'functionalAreas',
	COUNTRIES = 'countries',
	CITIES = 'cities',
	UNIVERSITIES = 'universities',
	EDUCATION_LEVELS = 'educationLevels',
	STUDY_MAJORS = 'studyMajors',
	EXPERIENCE_LEVELS = 'experienceLevels',
	GENDERS = 'genders',
	MARITAL_STATUSES = 'maritalStatuses',
	VISA_STATUSES = 'visaStatuses',
	SKILLS = 'skills',
	LANGUAGES = 'languages',
	BENEFITS = 'benefits',
	JOB_TYPES = 'jobTypes',
	DEPARTMENTS = 'departments',
	LOCATIONS = 'locations',
	HIRING_TYPES = 'hiringTypes',
	HIRING_SOURCES = 'hiringSources',
	CURRENT_STATUS = 'current_status',
	PERFORMANCE_RESULT = 'performance_result',
	KEY_TALENT = 'key_talent',
	CATEGORY = 'category',
	PRODUCT = 'product',
	SPECIALTY = 'specialty',
	SPECIALTY_TYPE = 'specialty_type',
	SPECIALTY_LEVEL = 'specialty_level',
	AGE_GROUPS = 'ageGroups',
	PROJECT_FIELD = 'project_field',
	PROJECT_SUBFIELD = 'project_sub_field',
	CERTIFICATES = 'certificates',
	JOBTYPE = 'jobType',
	SECTOR = 'sector',
	FUNCTIONAL_AREA = 'functionalArea',
	MINIMUM_EDUCATION = 'minimumEducation',
	EXPERIENCE_LEVEL = 'experienceLevel',
	LANGUAGES_KNOWN = 'languagesKnown',
	VISA_STATUS = 'visaStatus',
	NATIONALITIES = 'nationalities',
	COUNTRY_OF_THE_JOB = 'countryOfTheJob',
	COUNTRY = 'country',
	GENDER = 'gender',
	MARITAL_STATUS = 'maritalStatus',
	JOB_QUESTIONS_GROUPS = 'jobQuestionsGroups',
	CURRENCIES = 'currencies',
	NOTICE_PERIODS = 'noticePeriods',
	HOSPITAL = 'hospital',
}

export const BULK_JOB_POST_IMPORT_TYPE = {
	REQUESTED: 'requested',
	APPROVED: 'approved',
};

export const ANALYTICS_BARS_DEFAULT_LIMIT = 5;
export const META_TAGS_NAMES = {
	TITLE: 'title',
	DESCRIPTION: 'description',
	TYPE: 'type',
	IMAGE: 'image',
	URL: 'url',
	KEYWORDS: 'keywords',
};
export const VISA_STATUSES_KEYS = {
	ANY: 'any',
	NO_VISA: 'No Visa',
	TOURIST: 'Tourist',
	RESIDENT_VISA_TRANSFERABLE: 'Residant Visa - Transferable',
	RESIDENT_VISA_NON_TRANSFERABLE: 'Residant Visa - Non Transferable',
	CITIZEN: 'Citizen',
};
export const HIDDEN_FIELDS = {
	NATIONALITY: 'nationality',
	NATIONALITIES: 'nationalities',
	AGE: 'age',
	GENDER: 'gender',
	MARITAL_STATUS: 'maritalStatus',
	BIRTHDAY: 'birthday',
	DATE_OF_BIRTH: 'dateOfBirth',
	CRITERIA_GENDER: 'criteriaGender',
};

export const EVALUATION_FORM_QUESTION_TYPES = {
	WEIGHTED_QUESTION: 'weighted_question',
	YES_NO_QUESTION: 'yes_or_no_question',
	FREE_QUESTION: 'free_question',
};

export const SURVEY_QUESTION_TYPES = {
	WEIGHTED_QUESTION: 'weighted_question',
	YES_NO_QUESTION: 'yes_or_no_question',
	FREE_QUESTION: 'free_question',
};

export const DEBOUNCE_TIME = 400;

export const REMINDERS_LIST = [
	{ _id: 'hour', option: 'settings.reminders.hour/s' },
	{ _id: 'day', option: 'settings.reminders.day/s' },
	{ _id: 'month', option: 'settings.reminders.month/s' },
];
export const LIMIT_10 = 10;
export const LIMIT_1000 = 1000;
export const UNLIMITED = 1000;

export const NUMBER_ROUND_2_DIGITS = '1.2-2';
export const PX_TO_CM = 0.026458;
export const A4_SIZE = {
	// in cm
	WIDTH: 21,
	HEIGHT: 29.7,
};

export const TIME_ZONES: TimeZones = {
	'Asia/Jerusalem': 2,
	'Asia/Dubai': 4,
	'Asia/Riyadh': 3,
	'Asia/Kuwait': 3,
	'Africa/Cairo': 2,
	'America/New_York': -5,
};

export const SERVICE_PROVIDER_GROUPS = {
	SMS_SERVICES: 'sms_services',
	LOGIN_PROVIDERS: 'login_providers',
	CURRENCY_EXCHANGE_SERVICES: 'currency_exchange_services',
	BAYANATI: 'bayanati',
};

export const VISA_MANAGEMENT = 'visa_management';
export const DYNAMIC_DOCUMENT = 'dynamic_document';
export const BAYANATI_GRADE = 'bayanati_grade';

export const DROPDOWN_MODELS = {
	SECTORS: 'Sector',
	FUNCTIONAL_AREAS: 'FunctionalArea',
	COUNTRIES: 'Country',
	CITIES: 'City',
	UNIVERSITIES: 'University',
	EDUCATION_LEVELS: 'EducationalLevel',
	STUDY_MAJORS: 'StudyMajor',
	EXPERIENCE_LEVELS: 'ExperienceLevel',
	GENDERS: 'Gender',
	MARITAL_STATUSES: 'MaritalStatus',
	VISA_STATUSES: 'VisaStatus',
	SKILLS: 'Skill',
	LANGUAGES: 'Language',
	BENEFITS: 'Benefit',
	JOB_TYPES: 'JobType',
	DEPARTMENTS: 'Department',
	LOCATIONS: 'Location',
	HIRING_TYPES: 'HiringTypes',
	HIRING_SOURCES: 'HiringSource',
	CURRENT_STATUS: 'CurrentStatus',
	PERFORMANCE_RESULT: 'PerformanceResult',
	KEY_TALENT: 'KeyTalent',
	CATEGORY: 'Category',
	PRODUCT: 'Product',
	SPECIALTY: 'Specialty',
	PROJECT_FIELD: 'ProjectField',
	PROJECT_SUBFIELD: 'ProjectSubField',
};

export const INPUT_ACTION = {
	CREATE: 'create',
	UPDATE: 'update',
};

export const JOB_STATUS = {
	REQUESTED_PENDING: 'Requested - Pending',
	REQUESTED_APPROVED: 'Requested - Approved',
	REQUESTED_REJECTED: 'Requested - Rejected',
	REQUESTED_ON_HOLD: 'Requested - On Hold',
	REQUESTED_CANCELLED: 'Requested - Cancelled',
	PUBLISHED_ACTIVE: 'Published - Active',
	PUBLISHED_EXPIRED: 'Published - Expired',
	PUBLISHED_ON_HOLD: 'Published - On Hold',
	PUBLISHED_CANCELLED: 'Published - Cancelled',
};

export const CONTROLLER_TYPES = {
	FILE_UPLOAD: 'file-upload',
	TEXTBOX: 'textbox',
	DROPDOWN: 'dropdown',
	CHECKBOX: 'checkbox',
	RADIO: 'radio',
	DATEPICKER: 'datepicker',
	TIMEPICKER: 'timePicker',
	TEXTAREA: 'textarea',
	COUNTER: 'counter',
	PHONE_INPUT: 'phone-input',
	EMAIL: 'email',
};

export const PROFILE_FIELD_TYPES = {
	DROPDOWN: 'dropdown',
	MONEY: 'money',
	NUMBER: 'number',
	TEXT: 'text',
	BOOLEAN: 'boolean',
	AGE: 'age',
	LANGUAGES: 'languages',
};

export const NATIONAL_ID_REGEX = /^[a-zA-Z0-9\-]{6,}$/;

export const PASSWORD_STRENGTH_REGEX = /(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])/;

export const URL_REGEX = /(?:(?:https?|ftp|file):\/\/|www\.|ftp\.)(?:\([-A-Z0-9+&@#\/%=~_|$?!:,.]*\)|[-A-Z0-9+&@#\/%=~_|$?!:,.])*(?:\([-A-Z0-9+&@#\/%=~_|$?!:,.]*\)|[A-Z0-9+&@#\/%=~_|$])/i;
export const WILD_REGREX = /.*/;

export const APPLICATION_PROCESS_LOGS_COMMENT_TYPE = {
	UPLOADED_DOCUMENT: 'Uploaded document',
};

export const BULK_FEEDBACK_SELECTION_CRITERIA = {
	SELECTED_CANDIDATES: 'selected_candidates',
	FILTER_BY: 'filter_by',
};

export const BULK_UPLOAD_SHEET_NAME = 'Bulk Upload';

export const TEXT_INPUT_DEFAULT_MIN_MAX = {
	min: 1,
	max: 1000,
};

export const BULK_ACTIONS = {
	INTERVIEW: 'Interview',
};

export const MEETING_LINK_SOURCE = {
	GENERATED: 'generated',
	MANUAL: 'manual',
};

export const EMAIL_VALIDATOR_REGEX = new RegExp('^[a-z0-9._%+-]+@[a-z0-9-]{3,}[.]+[a-z]{2,4}$', 'i');
export const ALPHA_REGEX = /^[a-zA-Z\u0621-\u064A\u0660-\u06690-9\-.'_ ]+$/;

export const LOGIN_PROVIDERS = {
	FACEBOOK: 'facebook',
	LINKEDIN: 'linkedin',
	SSO: 'sso',
};

export const SURVEY_TABS = {
	SURVEY_BUILDER: 'survey_builder',
	SURVEY_LAYOUT: 'surveys_layouts',
	SURVEY_THEME: 'surveys_themes',
};

export const JOBS_TABS = {
	JOB_REQUISITIONS: 'job_requisitions',
	PUBLISHED_JOBS: 'published_jobs',
	INTERVIEWS: 'interviews',
	SHARED_PROFILES: 'shared_profiles',
	SHARED_OFFERS: 'shared_offers',
	BUDGETED_VACANCIES: 'budgeted_vacancies',
	SHARED_APPLICANTS: 'shared_applicants',
	SHARED_SURVEYS: 'shared_surveys',
};

export const JOB_DETAILS_FIELDS = {
	LANGUAGES: 'languages',
	JOB_CITY: 'job_city',
	JOB_COUNTRY: 'job_country',
	EXPERIENCE_LEVEL: 'experience_level',
	FUNCTIONAL_AREA: 'functional_area',
	SECTOR: 'sector',
	MINIMUM_EDUCATION: 'minimum_education',
	JOB_TYPE: 'job_type',
	GENDER: 'gender',
	MARITAL_STATUS: 'marital_status',
};

export const ALL_OPTIONS_ID = '000000000000000000000000';
export const LOOKUPS = {
	ALL_CITIES_OPTION: 'ALL_CITIES_OPTION',
	BOTH_GENDER_OPTION: 'BOTH_GENDER_OPTION',
};

export const EXPORTABLE_FIELD_TYPE = {
	JOB_POST: 'job-post',
	JOB_APPLICATION: 'job-application',
};
export const REQUISITION_TYPES = {
	NEW_VACANCY: 'new_vacancy',
	REPLACEMENT: 'replacement',
	ADDITIONAL: 'additional',
};
export const IMAGE_EXTENSIONS = [
	'apng',
	'png',
	'avif',
	'jpg',
	'jpeg',
	'gif',
	'jfif',
	'pjpeg',
	'pjp',
	'png',
	'svg',
	'svg',
	'ico',
	'bmp',
	'cur',
	'tif',
	'tiff',
];
export const PDF_EXTENSIONS = ['pdf'];
export const EXCEL_EXTENSIONS = ['xls', 'xlsx'];
export const DOC_EXTENSIONS = ['doc', 'docx'];
export const CSV_EXTENSIONS = ['csv'];
export const VIDEO_EXTENSIONS = [
	'webm',
	'mpg',
	'mp2',
	'mpeg',
	'mpe',
	'mpv',
	'ogg',
	'mp4',
	'm4p',
	'm4v',
	'avi',
	'wmv',
	'mov',
	'qt',
	'flv',
	'swf',
	'avchd',
];

export const ALL_EXTENSIONS = [
	...IMAGE_EXTENSIONS,
	...PDF_EXTENSIONS,
	...EXCEL_EXTENSIONS,
	...DOC_EXTENSIONS,
	...CSV_EXTENSIONS,
	...VIDEO_EXTENSIONS,
];

export const EXTENSIONS_MAP = {
	'video/*': VIDEO_EXTENSIONS,
	'image/*': IMAGE_EXTENSIONS,
	'.pdf': PDF_EXTENSIONS,
	'.doc': ['doc'],
	'.docx': ['docx'],
};

export const CAUSED_BY = {
	APPLICANT: 'applicant',
	RECRUITER: 'recruiter',
	HIRING_MANAGER: 'hiring_manager',
};

export const REJECTION_REASON = 'rejection_reason';
export const OFFER_STATUS = {
	REJECTED: 0,
	ACCEPTED: 1,
	PENDING: 2,
	WAITING: 3,
};

export const EMAIL = {
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_OFFER_STAGE: 'your job application has been moved to offer stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_ONBOARDING_STAGE: 'your job application has been moved to onboarding stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_SUCCESSFUL_STAGE: 'your job application has been moved to successful stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE:
		'your job application has been moved to unsuccessful stage',
};

export const ASSESSMENT_ACTIONS = {
	ACCEPT: 'accept',
	REJECT: 'reject',
	COMPLETE: 'complete',
	START: 'start',
	NEXT_QUESTION: 'next_question',
};

export const SUBMISSION_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	STARTED: 'started',
	COMPLETED: 'completed',
};
