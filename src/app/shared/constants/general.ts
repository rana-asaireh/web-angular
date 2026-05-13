import { Pagination } from '@shared/models/pagination.model';
import { TimeZones } from '@shared/models/time-zone.modle';

export function getPaginationInitials(): Pagination {
	return {
		page: 1,
		pageSize: 10,
		collectionSize: 1,
		maxSize: 100,
	};
}
export const JOB_TITLE_LENGTH_THRESHOLD = 10;
export const DEFAULT_EVALUATION_FORM_SCORE = 100;
export const ALL_OPTIONS_ID = '000000000000000000000000';
export const OTHER_ID_CANCELLATION_REASONS = '000000000000000000000001';
export const TOAST_DEFAULT_DELAY = 5000;
export const REDIRECT_AFTER_LONG_TIME = 5000;
export const REDIRECT_AFTER_TIME = 1000;
export const DEBOUNCE_TIME = 400;
export const NUMBER_ROUND_2_DIGITS = '1.2-2';
export const PX_TO_CM = 0.026458;
export const BULK_UPLOAD_SHEET_NAME = 'Bulk Upload';
export const BULK_CANDIDATE_UPLOAD_SHEET_NAME = 'Bulk Candidate Upload';
export const BULK_FEEDBACK_UPLOAD_SHEET_NAME = 'Bulk Feedback Upload';
export const CUSTOM_EMAIL_KEY = 'custom_email';
export const MIN_DATE = -8640000000000000;
export const MAX_DATE = 8640000000000000;
export const MAX_SALARY_RANGE_VALUE = 1000000;
export const NOW = 'now';
export const SWITCH_TO_DELEGATED_USER_DELAY = 1500;
export const SWITCH_TO_DELEGATED_USER_DELAY_ON_ERROR = 3000;
export const LONG_DEBOUNCE_TIME = 800;
export const NUMBER_ROUND_1_DIGITS = '1.0-0';
export const NUMBER_ROUND_3_DIGITS = '1.1-2';
export const BUSINESS_PARTNER_ROLE = 'Business Partner';
export const REQUEST_STATUS = {
	PENDING: 'pending',
	DONE: 'done',
};
export const SESSION_TIMEOUT_PERIOD = 60;
export const DAYS_OF_WEEK = [
	'others.sunday',
	'others.monday',
	'others.tuesday',
	'others.wednesday',
	'others.thursday',
	'others.friday',
	'others.saturday',
];
export const SALARY_BENEFITS_TYPES = {
	FREE_TEXT: 'free_text',
	AMOUNT: 'amount',
	COMBINED: 'combined',
	PERCENTAGE: 'percentage',
};

export const SHARED_OFFERS_TYPES = {
	OFFER_REQUISITION: 'offer-requisitions',
	WITH_CANDIDATE: 'with-candidates',
};
export const SALARY_BENEFITS_VALUES = {
	PERCENTAGE: 1,
	AMOUNT: 2,
	FREE_TEXT: 3,
	COMBINED: 4,
};
export const SALARY_BENEFITS = {
	1: 'percentage',
	2: 'amount',
	3: 'free_text',
	4: 'combined',
};

export const SALARY_TO_BE_OFFERED = 'salary_to_be_offered';
export const SUPPRESS_ERRORS_FLAG = 'suppressErrors';
export const INACTIVE_INVIEWS_ACCOUNT = 'LOGOUT_USER_BECAUSE_INACTIVE';
export const COMPOSITE = 'composite';
export const ANALYTICS_BARS_DEFAULT_LIMIT = 5;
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
	'Asia/Kolkata': '5:30',
	'Asia/Seoul': 9,
	'America/Mexico_City': -6,
	'Africa/Algiers': 1,
	'Asia/Qatar': 3,
	'Asia/Muscat': 4,
	'Asia/Bangkok': 7,
	'Asia/Jakarta': 7,
	'Asia/Singapore': 8,
};

export const SERVICE_PROVIDER_GROUPS = {
	SMS_SERVICES: 'sms_services',
	LOGIN_PROVIDERS: 'login_providers',
	CURRENCY_EXCHANGE_SERVICES: 'currency_exchange_services',
	BAYANATI: 'bayanati',
};

export const INPUT_ACTION = {
	CREATE: 'create',
	UPDATE: 'update',
};
export const SOCIAL_MEDIA_REGEX = {
	FACEBOOK: /^(https?:\/\/)?(www\.)?facebook\.com\/[a-zA-Z0-9._-]+\/?$/,
	LINKEDIN: /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[a-zA-Z0-9._-]+\/?$/,
	MICROSOFT_TEAMS: /^(https?:\/\/)?teams\.microsoft\.com\/.*/,
	TWITTER: /^(https?:\/\/)?(www\.)?x\.com\/[a-zA-Z0-9_]+\/?$/,
};
export const NATIONAL_ID_REGEX = (nationalIdLength: string) => new RegExp('^[a-zA-Z0-9\\-]{' + nationalIdLength + '}$');
export const NATIONAL_ID_WITHOUT_MIN_REGEX = () => new RegExp('^[a-zA-Z0-9\\-]*$');
export const PASSWORD_STRENGTH_REGEX = /(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])/;
export const HTTPS_URL_REGEX = /^(https?:\/\/)(?:\([-A-Z0-9+&@#\/%=~_|$?!:,.]*\)|[-A-Z0-9+&@#\/%=~_|$?!:,.])*(?:\([-A-Z0-9+&@#\/%=~_|$?!:,.]*\)|[A-Z0-9+&@#\/%=~_|$])/i;
export const WILD_REGEX = /.*/;
export const DATE_REGEX = /^[a-zA-Z]{3}, [a-zA-Z]{3} \d{1,2}, \d{4}$/;
export const NUMBERS_REGEX = /^[0-9]+$/;
export const POSITIVE_NEGATIVE_INTEGER_NUMBER = '^-?[0-9]*$';
export const FIELD_INDEX_DECIMAL_FORMAT = '2.0';
export const APPLICATION_PROCESS_LOGS_COMMENT_TYPE = {
	UPLOADED_DOCUMENT: 'Uploaded document',
	ACCEPT_OFFER: 'accept-offer',
	REJECT_OFFER: 'reject-offer',
	SHARE_OFFER: 'share-offer',
	TEAM_FEEDS: 'team-feeds',
};

export const BULK_FEEDBACK_SELECTION_CRITERIA = {
	SELECTED_CANDIDATES: 'selected_candidates',
	FILTER_BY: 'filter_by',
	FILE_UPLOAD: 'file_upload',
};

export const BULK_FEEDBACK_FILTER_BY = {
	MATCHING_SCORE: 'matching_score',
	AGE: 'age',
	EXPECTED_SALARY: 'expected_salary',
	YEARS_OF_EXPERIENCE: 'years_of_experience',
};

// Regex will allow letters numbers and dashes only and up to one space only
export const LOGIN_PROVIDERS = {
	FACEBOOK: 'facebook',
	LINKEDIN: 'linkedin',
	SSO: 'sso',
	UAE_PASS: 'uaepass',
	SAML_SSO: 'saml sso',
	NAFATH: 'nafath',
};

export const EXPORTABLE_FIELD_TYPE = {
	JOB_POST: 'job-post',
	JOB_APPLICATION: 'job-application',
};

export const JOB_POST_GENERAL = {
	ORG_STRUCT_DROPDOWN: 'orgStructDropdown',
	CREATED_AT: 'created_at:-1',
	PUBLISHED: 'published',
	SHOW_PROFILE: 'show_profile',
	SHOW_JOB_DETAILS: 'show_job_details',
	SORT_APPLICATION_BY: 'sort_applicants_by',
	TERM: 'term',
	SENT: 'sent',
	RECEIVED: 'received',
};

export const SHARED_ITEM_STATUS = {
	REJECTED: 0,
	ACCEPTED: 1,
	PENDING: 2,
	WAITING: 3,
	SKIPPED: 5,
	EXPIRED: 6,
};

export const OFFER_APPROVAL_STATUS = {
	...SHARED_ITEM_STATUS,
	APPROVED: 4,
};

export const STATUS = {
	REJECTED: 0,
	ACCEPTED: 1,
	PENDING: 2,
	COMPLETED: 3,
};

export const OFFER_INVITATION_STATUS = {
	REJECTED: 0,
	ACCEPTED: 1,
	PENDING: 2,
	EXPIRED: 3,
};

export const EMAIL = {
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_OFFER_STAGE: 'your job application has been moved to offer stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE: 'your job application has been moved to next stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_ONBOARDING_STAGE: 'your job application has been moved to onboarding stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_SUCCESSFUL_STAGE: 'your job application has been moved to successful stage',
	YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE:
		'your job application has been moved to unsuccessful stage',
};

export enum EVALUATION_APPROVAL_STATUS {
	PENDING = 2,
	ACCEPTED = 1,
	REJECTED = 0,
}

export enum JOB_SUGGESTION_ACTION {
	DEFAULT_JOB_ACTION = 0,
	SUGGEST_JOB = 1,
	CONVERT_SUGGESTED_JOB = 2,
}

export enum JOB_OFFER_LINK_TYPES {
	SHARE_WITH_APPROVERS = 'Share With Approvers',
	SHARE_WITH_CANDIDATE = 'Share With Candidate',
}

export enum EXTERNAL_PAGES_CONSTANTS {
	PASSWORD = 'password',
	MULTI_FACTOR = 'multi_factor_code',
}

export const SVG_PATH = {
	ZOOM: '/assets/svg/zoom-meet.svg',
	MICROSOFT_TEAMS: '/assets/svg/microsoft-teams.svg',
	GOOGLE_MEET: '/assets/svg/google-meet.svg',
	WEBEX: '/assets/images/meeting-links-logo/webex-logo.png',
	GOOGLE_MAPS: '/assets/svg/map.svg',
};

export const INTERVIEW_TYPES = {
	UPCOMING: 'upcoming',
	SCHEDULED: 'scheduled',
	COMPLETED: 'completed',
	CANCELLED: 'cancelled',
};

export const MODAL_TYPE = {
	INFO: 'info',
	DANGER: 'danger',
	SUBMIT: 'submit',
};

export const EVALUATION_TYPE = {
	EVALUATION_FORM: 'evaluation_form',
	SURVEY_FORM: 'survey_form',
};

export const OFFER_LETTER_VARIABLE_TYPE = {
	OFFER: 1,
	ROUTING_DOC: 2,
};

export const CALENDAR_EVENTS_COLORS = [
	'#3AA6B9',
	'#98EECC',
	'#C38154',
	'#4F709C',
	'#8ADBBE',
	'#8AB4DB',
	'#8C8ADB',
	'#C18ADB',
	'#DB8ABD',
];

export const JOB_APPLICATION_NAVIGATION = {
	NEXT: 'next',
	PREVIOUS: 'previous',
};

export const REMINDER_CATEGORY = {
	GENERAL: 'General',
};

export const BREAK_POINTS = {
	sm: 576,
	md: 768,
	lg: 992,
	xl: 1200,
};

export const PROFILE_SOCIAL_MEDIA = {
	FACEBOOK: { key: 'facebook_url', icon: 'icomoon-facebook' },
	LINKEDIN: { key: 'linkedin_url', icon: 'icomoon-linkedin2' },
	TWITTER: { key: 'twitter_url', icon: 'icomoon-twitter-x' },
	MICROSOFT_TEAMS: { key: 'microsoft_teams_url', icon: 'icomoon-microsoftteams' },
};

export const LAZY_LOADING_SECTION = 'lazy-loading-section';
export type breakPoints = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
export const NOT_AVAILABLE = 'N/A';
export const DEFAULT_DATE_FORMAT = 'd MMMM, y';
export const DATE_WITH_SHORT_DAY_FORMAT = 'EEE, MMMM d, yyyy';
export const DEFAULT_TIME_FORMAT = 'hh:mm a';
export const DEFAULT_DATE_TIME_FORMAT = DEFAULT_DATE_FORMAT + ' ' + DEFAULT_TIME_FORMAT;
export type ORG_STRUCTURE_SHOW_AS_OPTIONS = 'list' | 'withCommas';
export const FORM_STATUS = {
	INVALID: 'INVALID',
	VALID: 'VALID',
};

export const EMPTY_DASH_LABEL = '-';

export const FIELD_CUSTOMIZATION_TYPES: {
	'add-job': string;
	'suggest-job': string;
	'all-job': string;
	'my-job': string;
	cv: string;
} = {
	'add-job': 'add_job',
	'suggest-job': 'suggest_job',
	'all-job': 'all_job',
	'my-job': 'my_job',
	cv: 'upload_cv',
};

export const REGISTRARTION_REDIRECT_ROUTE = 'registrartionRedirectRoute';
export const DYNAMIC_PAGES_CODES = {
	LANDING_PAGE: 'landing-page',
	TERMS_AND_CONDITIONS_PAGE: 'terms-and-conditions-page',
	PRIVACY_POLICY_PAGE: 'privacy-policy-page',
	TERMS_AND_CONDITIONS_INTERNAL_POSTING_PAGE: 'terms-and-conditions-internal-posting-page',
	TERMS_AND_CONDITIONS_EXTERNAL_POSTING_PAGE: 'terms-and-conditions-external-posting-page',
	TERMS_AND_CONDITIONS_BOTH_POSTING_PAGE: 'terms-and-conditions-both-posting-page',
};

export const INTERNAL_HIRING_REFERENCES = {
	both: DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_BOTH_POSTING_PAGE,
	no: DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_EXTERNAL_POSTING_PAGE,
	yes: DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_INTERNAL_POSTING_PAGE,
};

export const DYNAMIC_PAGES_TRANSLATIONS_KEYS: { [key: string]: string } = {
	[DYNAMIC_PAGES_CODES.LANDING_PAGE]: 'technical_settings.landing_page',
	[DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_PAGE]: 'technical_settings.terms_and_conditions',
	[DYNAMIC_PAGES_CODES.PRIVACY_POLICY_PAGE]: 'technical_settings.privacy_policy',
	[DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_INTERNAL_POSTING_PAGE]: 'technical_settings.internal_posting_page',
	[DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_EXTERNAL_POSTING_PAGE]: 'technical_settings.external_posting_page',
	[DYNAMIC_PAGES_CODES.TERMS_AND_CONDITIONS_BOTH_POSTING_PAGE]: 'technical_settings.both_posting_page',
};

export enum APPROVAL_STATUS {
	REJECTED = -1,
	APPROVED = 1,
	PENDING = 2,
	EXPIRED = 6,
}

export enum QUEUE_JOB_STATUS {
	WAITING = 'waiting',
	ACTIVE = 'active',
	COMPLETED = 'completed',
	FAILED = 'failed',
	CANCELLED = 'cancelled',
}

export enum QUEUE_JOB_ACTION_TYPE {
	CV_POPULATING = 'cv_populating',
}
export const DOCUMENT_FILE_TYPES = ['application/x-cfb', 'doc', 'docx'];
export const FILE_TYPES = ['video', 'pdf', ...DOCUMENT_FILE_TYPES];
export const EXCLUDED_COUNTRIES_CODES = ['IL'];

export const TABLE_ACTIONS = {
	EDIT: 'edit',
	DELETE: 'delete',
};

export const ROUTES_JOBS = {
	JOBSEEKER_ALL_JOBS: '/job-seeker/jobs/all-jobs',
	JOBSEEKER_MY_JOBS: '/job-seeker/jobs/my-jobs',
	JOBSEEKER_SUGGESTED_JOBS: '/job-seeker/jobs/suggested-jobs',
};

export const TEXT_DIRECTIONS = {
	RTL: 'rtl',
	LTR: 'ltr',
};

export const MIME_TYPES = {
	html: 'text/html',
};

export const MATCHING_SCORE_PENDING = undefined;
