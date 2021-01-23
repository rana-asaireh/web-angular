import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
	},
	auth: {
		login: environment.apiPath + '/auth/login/',
		forgetPassword: environment.apiPath + '/users/forget-password/',
		restPassword: environment.apiPath + '/users/{id}/reset-password?token={token}',
	},
	admin: {
		users: {
			list: environment.apiPath + '/admins',
			create: environment.apiPath + '/admins',
			update: environment.apiPath + '/admins',
			delete: environment.apiPath + '/admins',
			find: environment.apiPath + '/admins',
		},
		roles: `${environment.apiPath}/roles`,
		dropdownValues: {
			sectors: {
				list: environment.apiPath + '/sectors?type={type}',
				find: environment.apiPath + '/sectors?type={type}',
				create: environment.apiPath + '/sectors?type={type}',
				delete: environment.apiPath + '/sectors?type={type}',
			},
			functionalAreas: {
				list: environment.apiPath + '/functional-areas?type={type}',
				find: environment.apiPath + '/functional-areas?type={type}',
				create: environment.apiPath + '/functional-areas?type={type}',
				delete: environment.apiPath + '/functional-areas?type={type}',
			},
			countries: {
				list: environment.apiPath + '/countries?type={type}',
				find: environment.apiPath + '/countries/{country_id}?type={type}',
				create: environment.apiPath + '/countries?type={type}',
				delete: environment.apiPath + '/countries?type={type}',
			},
			cities: {
				// TODO: use countries api
				list: environment.apiPath + '/countries/{country_id}/cities?type={type}',
				// list: environment.apiPath + '/cities?type={type}',
				find: environment.apiPath + '/cities/{city_id}?type={type}',
				create: environment.apiPath + '/cities?type={type}',
				delete: environment.apiPath + '/cities?type={type}',
			},
			universities: {
				// TODO: use countries api
				list: environment.apiPath + '/countries/{country_id}/universities?type={type}',
				// list: environment.apiPath + '/cities?type={type}',
				find: environment.apiPath + '/universities/{university_id}?type={type}',
				create: environment.apiPath + '/universities?type={type}',
				delete: environment.apiPath + '/universities?type={type}',
			},
			educationLevels: {
				list: environment.apiPath + '/educational-levels?type={type}',
				find: environment.apiPath + '/educational-levels?type={type}',
				create: environment.apiPath + '/educational-levels?type={type}',
				delete: environment.apiPath + '/educational-levels?type={type}',
			},
		},
	},
	files: {
		upload: environment.apiPath + '/files/'
	},
	categories: {
		getAll: environment.apiPath + '/evaluation-form-categories/'
	},
	settings: {
		updateTheme: environment.apiPath + '/theme-settings/',
		getTheme: environment.apiPath + '/theme-settings/'
	},
	evaluation_forms: `${environment.apiPath}/evaluation-form`
};
