export const OLD_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/admin/dynamic-documents',
	BRANDING_THEME: '/admin/settings/theme',
	REMINDERS: '/admin/reminders',
	ROLES: '/admin/roles',
	BANNED_CANDIDATES: '/admin/banned-candidates',
};

export const NEW_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/settings/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/settings/dynamic-documents/list',
	BRANDING_THEME: '/settings/branding-theme/logo-and-theme',
	REMINDERS: '/settings/reminders',
	ROLES: '/settings/roles',
	BANNED_CANDIDATES: '/settings/banned-candidates',
};

export const NEW_VERSION_ROUTES_MAPPER = {
	[OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT]: NEW_PATHS.UPDATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.CREATE_DYNAMIC_DOCUMENT]: NEW_PATHS.CREATE_DYNAMIC_DOCUMENT,
	[OLD_PATHS.LIST_DYNAMIC_DOCUMENTS]: NEW_PATHS.LIST_DYNAMIC_DOCUMENTS,
	[OLD_PATHS.BRANDING_THEME]: NEW_PATHS.BRANDING_THEME,
	[OLD_PATHS.REMINDERS]: NEW_PATHS.REMINDERS,
	[OLD_PATHS.ROLES]: NEW_PATHS.ROLES,
	[OLD_PATHS.BANNED_CANDIDATES]: NEW_PATHS.BANNED_CANDIDATES,
};
