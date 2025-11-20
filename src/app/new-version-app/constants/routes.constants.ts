export const OLD_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/admin/dynamic-documents',
	BRANDING_THEME: '/admin/settings/theme',
	REMINDERS: '/admin/reminders',
	ROLES: '/admin/roles',
	JOB_POST_EXPORTABLE_FIELDS: '/admin/exportable-fields/job-post',
	JOB_APPLICATION_EXPORTABLE_FIELDS: '/admin/exportable-fields/job-application',
	USERS_GROUP: '/admin/users/group-users',
	ACCESS_REQUESTS: '/admin/access-requests',
	AUDIT_SECURITY_LOG: '/admin/audit-log/security',
};

export const NEW_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/settings/dynamic-documents/list',
	BRANDING_THEME: '/settings/branding-theme/logo-and-theme',
	REMINDERS: '/settings/reminders',
	ROLES: '/settings/roles',
	JOB_POST_EXPORTABLE_FIELDS: '/settings/exportable-fields/job-post',
	JOB_APPLICATION_EXPORTABLE_FIELDS: '/settings/exportable-fields/job-application',
	USERS_GROUP: '/settings/users/users-group',
	ACCESS_REQUESTS: '/settings/access-requests',
	AUDIT_SECURITY_LOG: '/settings/audit-log/security',
};

export const NEW_VERSION_ROUTES_MAPPER = {
	[OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT]: NEW_PATHS.UPDATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.CREATE_DYNAMIC_DOCUMENT]: NEW_PATHS.CREATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.LIST_DYNAMIC_DOCUMENTS]: NEW_PATHS.LIST_DYNAMIC_DOCUMENTS,
	[OLD_PATHS.BRANDING_THEME]: NEW_PATHS.BRANDING_THEME,
	[OLD_PATHS.REMINDERS]: NEW_PATHS.REMINDERS,
	[OLD_PATHS.ROLES]: NEW_PATHS.ROLES,
	[OLD_PATHS.JOB_POST_EXPORTABLE_FIELDS]: NEW_PATHS.JOB_POST_EXPORTABLE_FIELDS,
	[OLD_PATHS.JOB_APPLICATION_EXPORTABLE_FIELDS]: NEW_PATHS.JOB_APPLICATION_EXPORTABLE_FIELDS,
	[OLD_PATHS.USERS_GROUP]: NEW_PATHS.USERS_GROUP,
	[OLD_PATHS.ACCESS_REQUESTS]: NEW_PATHS.ACCESS_REQUESTS,
	[OLD_PATHS.AUDIT_SECURITY_LOG]: NEW_PATHS.AUDIT_SECURITY_LOG,
};
