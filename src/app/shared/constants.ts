import { Pagination } from './models/pagination.model';

// constants example
export const USER_STATUS = {
	ACTIVE: 'ACTIVE',
	DISABLED: 'DISABLED',
};

export const ADMIN_ROLES = {
	ADMINS_LIST: 'admins_list',
	ADMINS_UPDATE: 'admins_update',
	ADMINS_CREATE: 'admins_create',
	ADMINS_DELETE: 'admins_delete',
	ROLES_LIST: 'roles_list',
	ROLES_DELETE: 'roles_delete',
	ROLES_CREATE: 'roles_create',
	ROLES_UPDATE: 'roles_update',
	SUPER_ADMIN: 'super_admin',
	ORG_STRUCTURE_CREATE: 'orgStructures_create',
	ORG_STRUCTURE_UPDATE: 'orgStructures_update',
	ORG_STRUCTURE_DELETE: 'orgStructures_delete',
	EVALUATION_FORM_CREATE: 'evaluationForm_create',
	EVALUATION_FORM_UPDATE: 'evaluationForm_update',
	OFFER_LETTER_CREATE: 'offerLetter_create',
	OFFER_LETTER_UPDATE: 'offerLetter_update',
	OFFER_LETTER_DELETE: 'offerLetter_delete',
	ORG_STRUCTURES_UNIT_LIST: 'orgStructureUnits_list',
	SALARY_SCALE_LEVEL_UPDATE: 'salaryScaleLevel_upsert',
	EMAIL_TEMPLATE_LIST: 'emailTemplates_list',
	EMAIL_TEMPLATE_UPDATE: 'emailTemplates_update',
	JOB_APPLICATION_LIST: 'jobApplication_list',
};

export function getPaginationInitials(): Pagination {
	return {
		page: 1,
		pageSize: 4,
		collectionSize: 1,
		maxSize: 100,
	};
}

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

export const DEFAULT_USER_LOGO_CLASS = 'icomoon-stander';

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
};
export const USER_TYPES = {
	ADMIN: 'Admin',
	JOB_SEEKER: 'Jobseeker',
};
export const GRADES = [4, 5, 7, 100];
export const TOAST_DEFAULT_DELAY = 5000;
export const REDIRECT_AFTER_TIME = 2000;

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
};

export const FIXED_ROLES_KEYS = {
	HIRING_MANAGER: 'hiring_manager',
	RECRUITER: 'recruiter',
	INTERVIEWER: 'interviewer',
	SUPER_ADMIN: 'super_admin',
	APPROVER: 'approver',
};

export const NOTICE_PERIODS = [
	// hardcoded based on BE team request
	{
		id: 0,
		key: '1 week',
		value: '1 week',
	},
	{
		id: 1,
		key: '2 weeks',
		value: '2 weeks',
	},
	{
		id: 2,
		key: '3 weeks',
		value: '3 weeks',
	},
	{
		id: 3,
		key: '1 month',
		value: '1 month',
	},
	{
		id: 4,
		key: '2 months',
		value: '2 months',
	},
];

export const ACTIONS = {
	INTERVIEW: 'interview',
	PROFILE_APPROVAL: 'profile_approval',
	CHECKLIST_WITH_UPLOAD: 'checklist_with_upload',
	OFFER_CYCLE: 'offer_cycle',
	BOARDING_LIST: 'boarding_list',
	SHARED: 'shared',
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
	INTERVIEW: 'interview',
	TEST: 'test',
	CHECKLIST_WITH_UPLOAD: 'checklist_with_upload',
	OFFER_CYCLE: 'offer_cycle',
	HIRED: 'hired',
	MEDICAL_PROCESS_CHECKLIST: 'medical_process_checklist',
	VISA_APPLICATION_PROCESS_CHECKLIST: 'visa_application_process_checklist',
	UNSUCCESSFUL: 'unsuccessful',
	JUNK: 'junk',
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
	PUT_ON_HOLD: 'put_on_hold',
	CANCEL_JOB: 'cancel_job',
	CLOSE_JOB: 'close_job',
	RE_OPEN_JOB: 're_open_job',
	PUBLISH_JOB: 'publish_job',
	APPROVE_JOB: 'approve_job',
	REJECT_JOB: 'reject_job',
};

export const SEARCH_BAR_FILTER_OPTIONS = [
	{ id: 1, key: 'all', value: 'all' },
	{ id: 2, key: 'active', value: 'active' },
	{ id: 3, key: 'deleted', value: 'deleted' },
];
