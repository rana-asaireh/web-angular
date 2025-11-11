export const OLD_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/admin/dynamic-documents',
	BRANDING_THEME: '/admin/settings/theme',
	REMINDERS: '/admin/reminders',
	ROLES: '/admin/roles',
	SORTING_CRITERIA: '/admin/sorting-criteria',
	ACCESS_REQUESTS: '/admin/access-requests',
	AUDIT_LOG: '/admin/audit-log',
	BANNED_CANDIDATES: '/admin/banned-candidates',
	AUDIT_SECURITY_LOG: '/admin/audit-log/security',
	DICTIONARY: '/admin/dictionary',
};

export const NEW_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/settings/dynamic-documents/list',
	BRANDING_THEME: '/settings/branding-theme/logo-and-theme',
	REMINDERS: '/settings/reminders',
	ROLES: '/settings/roles',
	SORTING_CRITERIA: '/settings/sorting-criteria',
	ACCESS_REQUESTS: '/settings/access-requests',
	AUDIT_LOG: '/settings/audit-log',
	BANNED_CANDIDATES: '/settings/banned-candidates',
	AUDIT_SECURITY_LOG: '/settings/audit-log/security',
	DICTIONARY: '/settings/dictionary',
};

export const NEW_VERSION_ROUTES_MAPPER = {
	[OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT]: NEW_PATHS.UPDATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.CREATE_DYNAMIC_DOCUMENT]: NEW_PATHS.CREATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.LIST_DYNAMIC_DOCUMENTS]: NEW_PATHS.LIST_DYNAMIC_DOCUMENTS,
	[OLD_PATHS.BRANDING_THEME]: NEW_PATHS.BRANDING_THEME,
	[OLD_PATHS.REMINDERS]: NEW_PATHS.REMINDERS,
	[OLD_PATHS.ROLES]: NEW_PATHS.ROLES,
	[OLD_PATHS.SORTING_CRITERIA]: NEW_PATHS.SORTING_CRITERIA,
	[OLD_PATHS.ACCESS_REQUESTS]: NEW_PATHS.ACCESS_REQUESTS,
	[OLD_PATHS.AUDIT_LOG]: NEW_PATHS.AUDIT_LOG,
	[OLD_PATHS.BANNED_CANDIDATES]: NEW_PATHS.BANNED_CANDIDATES,
	[OLD_PATHS.AUDIT_SECURITY_LOG]: NEW_PATHS.AUDIT_SECURITY_LOG,
	[OLD_PATHS.DICTIONARY]: NEW_PATHS.DICTIONARY,
};
