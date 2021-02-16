import { SearchCountryField, TooltipLabel, CountryISO, PhoneNumberFormat } from 'ngx-intl-tel-input';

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
};

export const PAGINATION_INITIALS = {
	page: 1,
	pageSize: 4,
	collectionSize: 1,
	maxSize: 100,
};

export const PHONE_INPUT_INITIALS = {
	separateDialCode: false,
	preferredCountries: [CountryISO.UnitedArabEmirates, CountryISO.UnitedKingdom],
	searchCountryField: [SearchCountryField.Iso2, SearchCountryField.Name],
	selectFirstCountry: false,
	numberFormat: PhoneNumberFormat.International,
	phoneValidation: true,
	tooltipField: TooltipLabel.Name,
	selectedCountryISO: CountryISO.SaudiArabia,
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
	JOB_SEEKER: 'jobseeker',
	JOB_POST: 'job_post',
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
