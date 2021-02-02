import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
	},
	auth: {
		login: environment.apiPath + '/auth/login/',
		forgetPassword: environment.apiPath + '/users/forget-password/',
		restPassword: environment.apiPath + '/users/{id}/reset-password?token={token}',
		refreshToken: environment.apiPath + '/auth/refresh-token',
	},
	admin: {
		users: {
			list: environment.apiPath + '/admins',
			create: environment.apiPath + '/admins',
			update: environment.apiPath + '/admins',
			delete: environment.apiPath + '/admins',
			find: environment.apiPath + '/admins',
		},
		roles: `${environment.apiPath}/roles/`,
		permissions: `${environment.apiPath}/permissions/`,
		dropdownValues: {
			sectors: {
				list: environment.apiPath + '/sectors?type={type}',
				find: environment.apiPath + '/sectors?type={type}',
				create: environment.apiPath + '/sectors?type={type}',
				delete: environment.apiPath + '/sectors/{id}?type={type}',
				update: environment.apiPath + '/sectors/{id}?type={type}',
			},
			functionalAreas: {
				list: environment.apiPath + '/functional-areas?type={type}',
				find: environment.apiPath + '/functional-areas?type={type}',
				create: environment.apiPath + '/functional-areas?type={type}',
				update: environment.apiPath + '/functional-areas/{id}?type={type}',
				delete: environment.apiPath + '/functional-areas/{id}?type={type}',
			},
			countries: {
				list: environment.apiPath + '/countries?type={type}',
				find: environment.apiPath + '/countries/{country_id}?type={type}',
				create: environment.apiPath + '/countries?type={type}',
				update: environment.apiPath + '/countries/{id}?type={type}',
				delete: environment.apiPath + '/countries/{id}?type={type}',
			},
			cities: {
				// TODO: use countries api
				list: environment.apiPath + '/countries/{country_id}/cities?type={type}',
				// list: environment.apiPath + '/cities?type={type}',
				find: environment.apiPath + '/cities/{city_id}?type={type}',
				create: environment.apiPath + '/cities?type={type}',
				update: environment.apiPath + '/cities/{id}?type={type}',
				delete: environment.apiPath + '/cities/{id}?type={type}',
			},
			universities: {
				// TODO: use countries api
				list: environment.apiPath + '/countries/{country_id}/universities?type={type}',
				// list: environment.apiPath + '/cities?type={type}',
				find: environment.apiPath + '/universities/{university_id}?type={type}',
				create: environment.apiPath + '/universities?type={type}',
				update: environment.apiPath + '/universities/{id}?type={type}',
				delete: environment.apiPath + '/universities/{id}?type={type}',
			},
			educationLevels: {
				list: environment.apiPath + '/educational-levels?type={type}',
				find: environment.apiPath + '/educational-levels?type={type}',
				create: environment.apiPath + '/educational-levels?type={type}',
				update: environment.apiPath + '/educational-levels/{id}?type={type}',
				delete: environment.apiPath + '/educational-levels/{id}?type={type}',
			},
			studyMajors: {
				list: environment.apiPath + '/study-majors?type={type}',
				find: environment.apiPath + '/study-majors?type={type}',
				create: environment.apiPath + '/study-majors?type={type}',
				update: environment.apiPath + '/study-majors/{id}?type={type}',
				delete: environment.apiPath + '/study-majors/{id}?type={type}',
			},
			experienceLevels: {
				list: environment.apiPath + '/experience-levels?type={type}',
				find: environment.apiPath + '/experience-levels?type={type}',
				create: environment.apiPath + '/experience-levels?type={type}',
				update: environment.apiPath + '/experience-levels/{id}?type={type}',
				delete: environment.apiPath + '/experience-levels/{id}?type={type}',
			},
			genders: {
				list: environment.apiPath + '/gender?type={type}',
				find: environment.apiPath + '/gender?type={type}',
				create: environment.apiPath + '/gender?type={type}',
				update: environment.apiPath + '/gender/{id}?type={type}',
				delete: environment.apiPath + '/gender/{id}?type={type}',
			},
			maritalStatuses: {
				list: environment.apiPath + '/marital-statuses?type={type}',
				find: environment.apiPath + '/marital-statuses?type={type}',
				create: environment.apiPath + '/marital-statuses?type={type}',
				update: environment.apiPath + '/marital-statuses/{id}?type={type}',
				delete: environment.apiPath + '/marital-statuses/{id}?type={type}',
			},
			visaStatuses: {
				list: environment.apiPath + '/visa-statuses?type={type}',
				find: environment.apiPath + '/visa-statuses?type={type}',
				create: environment.apiPath + '/visa-statuses?type={type}',
				update: environment.apiPath + '/visa-statuses/{id}?type={type}',
				delete: environment.apiPath + '/visa-statuses/{id}?type={type}',
			},
			skills: {
				list: environment.apiPath + '/skills?type={type}',
				find: environment.apiPath + '/skills?type={type}',
				create: environment.apiPath + '/skills?type={type}',
				update: environment.apiPath + '/skills/{id}?type={type}',
				delete: environment.apiPath + '/skills/{id}?type={type}',
			},
			languages: {
				list: environment.apiPath + '/languages?type={type}',
				find: environment.apiPath + '/languages?type={type}',
				create: environment.apiPath + '/languages?type={type}',
				update: environment.apiPath + '/languages/{id}?type={type}',
				delete: environment.apiPath + '/languages/{id}?type={type}',
			},
			benefits: {
				list: environment.apiPath + '/benefits?type={type}',
				find: environment.apiPath + '/benefits?type={type}',
				create: environment.apiPath + '/benefits?type={type}',
				update: environment.apiPath + '/benefits/{id}?type={type}',
				delete: environment.apiPath + '/benefits/{id}?type={type}',
			},
		},
		evaluationForm: {
			getAll: `${environment.apiPath}/evaluation-forms/`,
			create: `${environment.apiPath}/evaluation-forms/`,
			getItem: `${environment.apiPath}/evaluation-forms/{id}`,
			update: `${environment.apiPath}/evaluation-forms/{id}`,
			delete: `${environment.apiPath}/evaluation-forms/{id}`,
		},
		orgStructure: {
			getAll: `${environment.apiPath}/org-structures/`,
			create: `${environment.apiPath}/org-structures/`,
			getItem: `${environment.apiPath}/org-structures/{id}`,
			update: `${environment.apiPath}/org-structures/{id}`,
			delete: `${environment.apiPath}/org-structures/{id}`,
			units: `${environment.apiPath}/org-structures/{id}/units`,
		},
	},
	files: {
		upload: environment.apiPath + '/files/',
		getFile: environment.apiPath + '/files?fileKey={file_key}',
	},
	categories: {
		getAll: environment.apiPath + '/evaluation-form-categories/',
	},
	settings: {
		updateTheme: environment.apiPath + '/theme-settings/',
		getTheme: environment.apiPath + '/theme-settings/',
	},
};
