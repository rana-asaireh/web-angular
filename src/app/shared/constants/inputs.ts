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
	WILD_SLIDER: 'wild-slider',
	COLOR_PICKER: 'color-picker',
	EDITOR: 'editor',
};

export const WILD_SLIDER = 'wild_slider';
export const COLOR_PICKER = 'color_picker';

export const DROPDOWN_VALUES_SECTIONS_ROUTES = {
	JOB_SEEKER: 'job-seeker',
	JOB_POST: 'job-post',
	EMPLOYER: 'employer',
};
export const DROPDOWN_VALUES_SECTION_TYPES = {
	JOB_SEEKER: 'job_seeker',
	JOB_POST: 'job_post',
	JOB_POST_ENABLED: 'job_post_enabled',
	JOB_SEEKER_ENABLED: 'job_seeker_enabled',
	INTERNAL_DATABASE: 'internal_database',
	EMPLOYER: 'employer',
};
export const GRADES = [4, 5, 7, 100];
// max file upload size in MB
export const FILE_MAX_SIZE = 10;
export const MAX_FLOAT_LENGTH = 16;

export const SEARCH_BAR_FILTER_OPTIONS = [
	{ id: 1, key: 'all', value: 'all' },
	{ id: 2, key: 'active', value: 'active' },
	{ id: 3, key: 'deleted', value: 'deleted' },
];

export const FORM_INPUT_BUILDER_TYPES = {
	TEXT_INPUT: 'text_input',
	FREE_TEXT: 'free_text',
	MULTIPLE_CHOICES: 'multiple_choices',
	SINGLE_CHOICES: 'single_choices',
	DROPDOWN_VALUES: 'dropdown_values',
	DROPDOWN_LIST: 'dropdown_list',
	UPLOAD: 'upload',
	DATE: 'date',
	PHONE: 'phone',
	TIME_PICKER: 'timePicker',
	EDITOR: 'editor',
};

export const INPUT_BUILDER_TYPES = {
	...FORM_INPUT_BUILDER_TYPES,
	COUNTER: 'counter',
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
	text_input: 'ri-file-text-line',
	date: 'ri-calendar-event-line',
	upload: 'ri-file-upload-line',
	composite: 'ri-microsoft-line',
	phone: 'ri-phone-line',
	single_choices: 'ri-list-radio',
	dropdown_values: 'ri-list-check',
	dropdown_list: 'ri-list-check',
	free_text: 'ri-file-text-fill',
	multiple_choices: 'ri-checkbox-multiple-fill',
	timePicker: 'ri-time-line',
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
	CONTRACT_PERIOD = 'contractPeriod',
	CONTRACT_PERIODS = 'contract_periods',
	SECTOR = 'sector',
	FUNCTIONAL_AREA = 'functionalArea',
	MINIMUM_EDUCATION = 'minimumEducation',
	EXPERIENCE_LEVEL = 'experienceLevel',
	LANGUAGES_KNOWN = 'languagesKnown',
	VISA_STATUS = 'visaStatus',
	NATIONALITIES = 'nationalities',
	GENDER = 'gender',
	MARITAL_STATUS = 'maritalStatus',
	JOB_QUESTIONS_GROUPS = 'jobQuestionsGroups',
	CURRENCIES = 'currencies',
	NOTICE_PERIODS = 'noticePeriods',
	HOSPITAL = 'hospital',
	CONTRACT_TYPE = 'contract_type',
	CONTRACT_TYPES = 'contract_types',
	COMPANY_SIZE = 'companySize',
	COMPANY_ClASSIFICATION = 'companyClassification',
	COMPANY_TYPE = 'companyType',
	EXPECTED_MONTHLY_SALARY_PERCENTAGE_RANGES = 'expectedMonthlySalaryPercentageRanges',
	INVIEWS_JOBS = 'inviews_jobs',
	HUB_COMPANY_SIZE = 'hub_company_size',
	COMMUNICATION_CHANNEL = 'communication_channel',
	COMPANY = 'company',
	REFERRED_BY = 'referred_by',
	REFERRAL_RELATIONSHIP = 'referralRelationship',
	CANCELLATION_REASON = 'cancellation_reason',
}

export enum DROPDOWN_VALUES_INPUTS {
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
	HIRING_TYPES = 'hiringTypes',
	LOCATIONS = 'locations',
	HIRING_SOURCES = 'hiringSources',
	LANGUAGES = 'languages',
	DEPARTMENTS = 'departments',
	NOTICE_PERIODS = 'noticePeriods',
	EXPECTED_MONTHLY_SALARY_PERCENTAGE_RANGES = 'expectedMonthlySalaryPercentageRanges',
	CURRENCIES = 'currencies',
}

export const REMINDERS_LIST = [
	{ _id: 'hour', option: 'settings.reminders.hour/s' },
	{ _id: 'day', option: 'settings.reminders.day/s' },
	{ _id: 'month', option: 'settings.reminders.month/s' },
	{ _id: 'year', option: 'settings.reminders.year/s' },
];
export const MAX_INPUT_CHARACTERS_LIMIT = 256;
export const MAX_INPUT_CHARACTERS_MID_LIMIT = 2048;
export const MAX_INPUT_CHARACTERS_LONG_LIMIT = 4000;
export const DEFAULT_LIST_LIMIT = 10;
export const LIST_LIMIT_50 = 50;
export const UNLIMITED_LIST_LIMIT = 1000;
export const VISA_MANAGEMENT = 'visa_management';
export const DYNAMIC_DOCUMENT = 'dynamic_document';
export const BAYANATI_GRADE = 'bayanati_grade';
export const REFERENCE_CHECK = 'reference_check';
export const COMPOSITE = 'composite';
export const EMPLOYEE_EMAIL = 'employee_email';
export const TEXT_INPUT_DEFAULT_MIN_MAX = {
	min: 1,
	max: 1000,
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

export type documentType = 'PDF' | 'other' | undefined;

export type viewerType = 'google' | 'office' | 'mammoth' | 'pdf' | 'url';

export const ALL_EXTENSIONS = [
	...IMAGE_EXTENSIONS,
	...PDF_EXTENSIONS,
	...EXCEL_EXTENSIONS,
	...DOC_EXTENSIONS,
	...CSV_EXTENSIONS,
	...VIDEO_EXTENSIONS,
];
export const EXTENSIONS_MAP: { [key: string]: string[] } = {
	'video/*': VIDEO_EXTENSIONS,
	'image/*': IMAGE_EXTENSIONS,
	'.pdf': PDF_EXTENSIONS,
	'.doc': ['doc'],
	'.docx': ['docx'],
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
	'application/pdf': PDF_EXTENSIONS,
	'application/msword': ['doc'],
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
	'application/vnd.ms-excel': ['xls'],
};

export const CHECKLIST_FILE_TYPES: { [key: string]: string } = {
	XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	XLS: 'application/vnd.ms-excel',
	PDF: 'application/pdf',
	DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	DOC: 'application/msword',
	IMAGE: 'image/*',
};

export const FILE_TYPES: { [key: string]: string } = {
	...CHECKLIST_FILE_TYPES,
	VIDEO: 'video/*',
};

export const REJECTION_REASON = 'rejection_reason';
export const PROFILE_FIELD_TYPES = {
	DROPDOWN: 'dropdown',
	MONEY: 'money',
	NUMBER: 'number',
	TEXT: 'text',
	BOOLEAN: 'boolean',
	AGE: 'age',
	LANGUAGES: 'languages',
	MULTIPLE_DROPDOWN: 'multiple_dropdown',
};
export const VISA_STATUSES_KEYS = {
	ANY: 'any',
	NO_VISA: 'No Visa',
	TOURIST: 'Tourist',
	RESIDENT_VISA_TRANSFERABLE: 'Residant Visa - Transferable',
	RESIDENT_VISA_NON_TRANSFERABLE: 'Residant Visa - Non Transferable',
	CITIZEN: 'Citizen',
};

export const TIME_PICKER_KEYS = {
	HOUR: 'hour',
	MINUTE: 'minute',
	SECOND: 'second',
	HOUR_IN_12H: 'hourIn12Format',
};

export enum TEXT_BOX_INPUT_TYPE {
	COLOR = 'color',
	EMAIL = 'email',
	NUMBER = 'number',
	PASSWORD = 'password',
	TEXT = 'text',
}

export const NUMBER_OF_CANDIDATES_FILTER = [10, 25, 50];

export const IS_EXPORTABLE_ALLOW_LIST = [...Object.values(INPUT_BUILDER_TYPES), BAYANATI_GRADE, VISA_MANAGEMENT];

export const FILE_UPLOAD_EXCEL_ACCEPT_VALUES =
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel';

export const EMAIL_LOG_STATUS = {
	PENDING: 'pending',
	FAILED: 'failed',
	DELIVERED: 'delivered',
	CANCELLED: 'cancelled',
};
