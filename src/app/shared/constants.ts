import { Pagination } from './models/pagination.model';
import { TimeZones } from './models/time-zone.modle';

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

export const GRADES = [4, 5, 7, 100];
export const TOAST_DEFAULT_DELAY = 5000;
export const REDIRECT_AFTER_TIME = 1000;

// max file upload size in MB
export const FILE_MAX_SIZE = 10;

export enum OFFER_REQUISITION_TYPE {
	ORGANIZATION = 'org',
	FIXED = 'fixed',
}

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
	WEBEX: 'Webex',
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

export const INPUT_ACTION = {
	CREATE: 'create',
	UPDATE: 'update',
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

export const ACTION_STATUS = {
	PENDING: 'pending',
	ACCEPTED: 'accepted',
	REJECTED: 'rejected',
	WAITING: 'waiting',
	UNKNOWN: 'Unknown',
};

export const APPLICANT_ACTIONS_KEYS = {
	VIEW_DOCUMENTS: 'view_documents',
	MOVE_CANDIDATE_TO_NEXT_STAGE: 'move_candidate_to_next_stage',
	RANK_APPLICATION: 'rank_application',
	PICTURE_AS_PDF: 'picture_as_pdf',
	SHOW_PROFILE: 'show_profile',
	PROFILE_VIDEO: 'profile_video',
	REJECT_APPLICANT: 'reject_applicant',
	SHOW_APPLICANT_CV: 'show_applicant_cv',
	ADD_TAG: 'add_tag',
	RATE_APPLICANT: 'rate_applicant',
	SHOW_APPLICANT_HISTORY: 'show_applicant_history',
	ADD_TO_FOLDER: 'add_to_folder',
	REMOVE_FROM_FOLDER: 'remove_from_folder',
	SHARE_WITH_AGENCY: 'share_with_agency',
	VIEW_INTERNAL_DATABASE_FIELDS: 'view_internal_database_fields',
	EDIT_INTERNAL_DATABASE_FIELDS: 'edit_internal_database_fields',
	MOVE_TO_INTERNAL_DATABASE: 'move_to_internal_database',
	SHOW_JOB_DETAILS: 'show_job_details',
	APPLY_APPLICANT: 'apply_applicant',
};
