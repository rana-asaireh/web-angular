/**
 * Screen visibility key constants matching the API response keys.
 */
export const SCREEN_KEYS = {
	DASHBOARD: 'dashboard',
	JOB: 'job',
	CANDIDATES_SEARCH: 'candidates_search',
	AGENCIES: 'agencies',
	GRADUATES: 'graduates',
	FOLDERS: 'folders',
	SETTINGS: 'settings',
	INTERVIEWS_SCREEN: 'interviews_screen',
	SHARED_PROFILE_SCREEN: 'shared_profile_screen',
	SHARED_OFFERS_SCREEN: 'shared_offers_screen',
	SHARED_APPLICANTS_SCREEN: 'shared_applicants_screen',
	JOB_SCREEN: 'job_screen',
	COURSES: 'courses_screen',
	COMPANIES: 'companies',
	MY_PROFILE: 'my_profile',
} as const;

/**
 * Maps route paths (from ROLES_NAVIGATIONS and ROLES_NAVIGATIONS_FROM_WEBSITE_SETTINGS)
 * this used in getUserDefaultPage function to check the screen visibility for the route
 * and decide if it can be the default page or not, by mapping the route
 * to their corresponding screen visibility keys.
 */
export const ROUTE_SCREEN_KEY_MAP: Record<string, string> = {
	'/admin/man-power-plan': SCREEN_KEYS.JOB,
	'/admin/courses': SCREEN_KEYS.COURSES,
	'/graduates/search': SCREEN_KEYS.GRADUATES,
	'/admin/man-power-plan/interviews/pending-interviews-scheduling': SCREEN_KEYS.INTERVIEWS_SCREEN,
	'/admin/talent-acquisition/folders': SCREEN_KEYS.FOLDERS,
	'/admin/agency/list': SCREEN_KEYS.AGENCIES,
	'/admin/talent-acquisition/candidate-search': SCREEN_KEYS.CANDIDATES_SEARCH,
	'/admin/dropdown-values/job-seeker/sectors': SCREEN_KEYS.SETTINGS,
	'/admin/dropdown-values/internal-database': SCREEN_KEYS.SETTINGS,
	'/admin/roles': SCREEN_KEYS.SETTINGS,
	'/admin/users': SCREEN_KEYS.SETTINGS,
	'/admin/users/group-users': SCREEN_KEYS.SETTINGS,
	'/admin/org-structure': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/offer-letter': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/offer-requisition': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/salary-scale/structure': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/salary-scale/salary-range': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/salary-scale/benefits': SCREEN_KEYS.SETTINGS,
	'/admin/offer-settings/routing-docs': SCREEN_KEYS.SETTINGS,
	'/admin/alert-templates': SCREEN_KEYS.SETTINGS,
	'/admin/job-templates': SCREEN_KEYS.SETTINGS,
	'/admin/dynamic-documents': SCREEN_KEYS.SETTINGS,
	'/admin/stages-builder': SCREEN_KEYS.SETTINGS,
	'/admin/evaluation-form/theme': SCREEN_KEYS.SETTINGS,
	'/admin/evaluation-form/layout': SCREEN_KEYS.SETTINGS,
	'/admin/evaluation-form': SCREEN_KEYS.SETTINGS,
	'/admin/settings/theme': SCREEN_KEYS.SETTINGS,
	'/admin/job-question-builder': SCREEN_KEYS.SETTINGS,
	'/admin/inviews': SCREEN_KEYS.SETTINGS,
	'/admin/survey-builder': SCREEN_KEYS.SETTINGS,
	'/admin/visa-management': SCREEN_KEYS.SETTINGS,
	'/admin/reminders': SCREEN_KEYS.SETTINGS,
	'/admin/extra-fields/face-to-face-interview': SCREEN_KEYS.SETTINGS,
	'/admin/extra-fields/interview-form': SCREEN_KEYS.SETTINGS,
	'/admin/job-extra-fields': SCREEN_KEYS.SETTINGS,
	'/admin/exportable-fields/job-post': SCREEN_KEYS.SETTINGS,
	'/admin/sorting-criteria': SCREEN_KEYS.SETTINGS,
	'/admin/dictionary/agency': SCREEN_KEYS.SETTINGS,
	'/admin/assessment-builder': SCREEN_KEYS.SETTINGS,
	'/admin/audit-log': SCREEN_KEYS.SETTINGS,
	'/admin/access-requests': SCREEN_KEYS.SETTINGS,
	'/admin/job-settings/job-vacancy-requisition': SCREEN_KEYS.SETTINGS,
	'/admin/companies': SCREEN_KEYS.SETTINGS,
};
