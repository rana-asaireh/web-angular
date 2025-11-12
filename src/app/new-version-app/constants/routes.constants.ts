export const OLD_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/admin/dynamic-documents',
	BRANDING_THEME: '/admin/settings/theme',
	REMINDERS: '/admin/reminders',
	ROLES: '/admin/roles',
	JOB_VACANCY_REQUISITION: '/admin/job-settings/job-vacancy-requisition',
	JOB_VACANCY_REQUISITION_FIXED: '/admin/job-settings/job-vacancy-requisition/fixed',
	JOB_VACANCY_REQUISITION_ORG: '/admin/job-settings/job-vacancy-requisition/org',
};

export const NEW_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/settings/dynamic-documents/list',
	BRANDING_THEME: '/settings/branding-theme/logo-and-theme',
	REMINDERS: '/settings/reminders',
	ROLES: '/settings/roles',
	JOB_VACANCY_REQUISITION: '/settings/job-vacancy-requisition',
	JOB_VACANCY_REQUISITION_FIXED: '/settings/job-vacancy-requisition/fixed',
	JOB_VACANCY_REQUISITION_ORG: '/settings/job-vacancy-requisition/org',
};

export const NEW_VERSION_ROUTES_MAPPER = {
	[OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT]: NEW_PATHS.UPDATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.CREATE_DYNAMIC_DOCUMENT]: NEW_PATHS.CREATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.LIST_DYNAMIC_DOCUMENTS]: NEW_PATHS.LIST_DYNAMIC_DOCUMENTS,
	[OLD_PATHS.BRANDING_THEME]: NEW_PATHS.BRANDING_THEME,
	[OLD_PATHS.REMINDERS]: NEW_PATHS.REMINDERS,
	[OLD_PATHS.ROLES]: NEW_PATHS.ROLES,
	[OLD_PATHS.JOB_VACANCY_REQUISITION]: NEW_PATHS.JOB_VACANCY_REQUISITION,
	[OLD_PATHS.JOB_VACANCY_REQUISITION_FIXED]: NEW_PATHS.JOB_VACANCY_REQUISITION_FIXED,
	[OLD_PATHS.JOB_VACANCY_REQUISITION_ORG]: NEW_PATHS.JOB_VACANCY_REQUISITION_ORG,
};
