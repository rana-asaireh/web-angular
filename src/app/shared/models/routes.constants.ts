export const OFFER_SETTINGS_ROUTES = {
	ADMIN_OFFER_SETTINGS_OFFER_LETTERS_UPDATE: 'admin/offer-settings/offer-letter/update/$ID',
	ADMIN_OFFER_SETTINGS_ROUTING_DOCS_UPDATE: 'admin/offer-settings/routing-docs/update/$ID',
};

const OLD_PATHS = {
	UPDATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/update/:id',
	CREATE_DYNAMIC_DOCUMENT: '/admin/dynamic-documents/create',
	LIST_DYNAMIC_DOCUMENTS: '/admin/dynamic-documents',
	BRANDING_THEME: '/admin/settings/theme',
	REMINDERS: '/admin/reminders',
	ROLES: '/admin/roles',
};

export const NEW_VERSION_ROUTES = {
	[OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT]: '/settings/dynamic-documents/update/:id',
	[OLD_PATHS.CREATE_DYNAMIC_DOCUMENT]: '/settings/dynamic-documents/create',
	[OLD_PATHS.LIST_DYNAMIC_DOCUMENTS]: '/settings/dynamic-documents/list',
	[OLD_PATHS.BRANDING_THEME]: '/settings/branding-theme/logo-and-theme',
	[OLD_PATHS.REMINDERS]: '/settings/reminders',
	[OLD_PATHS.ROLES]: '/settings/roles',
};
