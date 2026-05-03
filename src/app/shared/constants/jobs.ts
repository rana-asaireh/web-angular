export const JOB_STATUS = {
	SUGGESTED_JOB: 'Suggested - Job',
	REQUESTED_PENDING: 'Requested - Pending',
	REQUESTED_APPROVED: 'Requested - Approved',
	REQUESTED_REJECTED: 'Requested - Rejected',
	REQUESTED_ON_HOLD: 'Requested - On Hold',
	REQUESTED_CANCELLED: 'Requested - Cancelled',
	PUBLISHED_ACTIVE: 'Published - Active',
	PUBLISHED_EXPIRED: 'Published - Expired',
	PUBLISHED_ON_HOLD: 'Published - On Hold',
	PUBLISHED_CANCELLED: 'Published - Cancelled',
	PUBLISHED_CLOSED: 'Published - Closed',
	VACANCY_REQUESTED_PENDING: 'Vacancy Requested - Pending',
	VACANCY_REQUESTED_APPROVED: 'Vacancy Requested - Approved',
	VACANCY_REQUESTED_REJECTED: 'Vacancy Requested - Rejected',
};

export const JOB_STATUS_LAN = {
	[JOB_STATUS.REQUESTED_PENDING]: 'تم الطلب - في انتظار الموافقة',
};

export const APPLICATION_PAYMENT_STATE = {
	VERIFIED: 'VERIFIED',
	PAYMENT_PENDING: 'PAYMENT_PENDING',
} as const;

export type ApplicationPaymentState = typeof APPLICATION_PAYMENT_STATE[keyof typeof APPLICATION_PAYMENT_STATE];

export const JOBS_TABS = {
	JOB_REQUISITIONS: 'job_requisitions',
	PUBLISHED_JOBS: 'published_jobs',
	INTERVIEWS: 'interviews',
	SHARED_PROFILES: 'shared_profiles',
	SHARED_OFFERS: 'shared_offers',
	BUDGETED_VACANCIES: 'budgeted_vacancies',
	BUDGETED_VACANCY_APPROVAL: 'budgeted_vacancy_approval',
	SHARED_APPLICANTS: 'shared_applicants',
	SHARED_SURVEYS: 'shared_surveys',
};
export const INTERVIEWS_ACTION = {
	CV: 'cv',
	TEAM_FEEDS: 'team_feeds',
	VIEW_EVALUATION_FORM: 'view_evaluation_form',
	VIEW_JOB_DETAILS: 'view_job_details',
	SET_UPDATE_REMINDER: 'set_update_reminder',
	REJECT: 'reject',
	ACCEPT: 'accept',
	FILL_EVALUATION: 'fill_evaluation',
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
export const LOOKUPS = {
	ALL_CITIES_OPTION: 'ALL_CITIES_OPTION',
	BOTH_GENDER_OPTION: 'BOTH_GENDER_OPTION',
};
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
	CONVERT_JOB: 'convert_job',
	PIN: 'pin',
	UNPIN: 'unpin',
	APPROVE_VACANCY: 'approve_vacancy',
	REJECT_VACANCY: 'reject_vacancy',
	CANCEL_APPROVAL: 'cancel_approval',
	GENERATE_ACCEPTED_APPLICANTS_REPORT: 'generate_accepted_applicants_report',
};
export const BULK_JOB_POST_IMPORT_TYPE = {
	REQUESTED: 'requested',
	APPROVED: 'approved',
};
export const REQUISITION_TYPES = {
	NEW_VACANCY: 'new_vacancy',
	REPLACEMENT: 'replacement',
	ADDITIONAL: 'additional',
};

export const JOB_CURRENCY = {
	JOB_SEEKER_CURRENCY: 'JOB_SEEKER',
	JOB_POST_CURRENCY: 'JOB_POST',
	SYSTEM_CURRENCY: 'SYSTEM',
};

export const NOMINATED_CANDIDATE_ACTIONS = {
	INVITE: 'invite',
	Apply: 'apply',
	VIEW_CV: 'view_cv',
	UPDATE: 'update',
	REMOVE: 'remove',
};

export const DASHBOARD_JOB_STATUS = {
	PUBLISHED: 'published',
	SUCCESSFUL: 'successful',
	REQUESTED: 'requested',
	HOLD: 'hold',
	CANCELED: 'canceled',
	TRANSFER: 'transfer',
	SOURCING: 'sourcing',
	BALANCE: 'balance',
	PUBLISHED_ACTIVE: 'published-active',
	REFERRED_CANDIDATES: 'referred-candidates',
	EXPIRED: 'expired',
};

export const DASHBOARD_JOB_SECTIONS = {
	JOB_VACANCY_STATS: 'job_vacancy_stats',
};

export const SHARED_OFFERS_ACTIONS = {
	VIEW_CV: 'view_cv',
	VIEW_PROFILE: 'view_profile',
	VIEW_JOB_DETAILS: 'view_job_details',
	VIEW_EVALUATION_FORM: 'view_evaluation_form',
	VIEW_UPLOADED_DOCUMENTS: 'view_uploaded_documents',
	ACCEPT: 'accept',
	REJECT: 'reject',
	TEAM_FEEDS: 'team_feeds',
};

export const APPLICATIONS_SOURCE = {
	FACEBOOK: 'facebook',
	TWITTER: 'twitter',
	WHATSAPP: 'whatsapp',
	LINKEDIN: 'linkedin',
	NAUKRI: 'naukri',
	EMAIL: 'email',
};
export const SOCIAL_BUTTONS_URL = {
	FACEBOOK: 'https://www.facebook.com/sharer/sharer.php?u=',
	TWITTER: 'https://x.com/intent/tweet?url=',
	WHATSAPP: 'https://api.whatsapp.com/send?text=',
	LINKEDIN: 'https://www.linkedin.com/sharing/share-offsite/?url=',
};
export const JOB_VISABILITY = {
	YES: 'yes',
	NO: 'no',
	NEITHER: 'neither',
};

export const JOB_POST_CONTRACT_TYPE = 'Contract';

export const EMPLOYEE_REFERRAL = 'Employee Referral';
