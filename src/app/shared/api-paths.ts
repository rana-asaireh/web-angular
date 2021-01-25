import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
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
				list: environment.apiPath + '/sectors??type={type}',
				find: environment.apiPath + '/sectors??type={type}',
				create: environment.apiPath + '/sectors??type={type}',
				delete: environment.apiPath + '/sectors??type={type}',
			},
			functionalAreas: {
				list: environment.apiPath + '/functional-areas??type={type}',
				find: environment.apiPath + '/functional-areas??type={type}',
				create: environment.apiPath + '/functional-areas??type={type}',
				delete: environment.apiPath + '/functional-areas??type={type}',
			},
			countries: {
				list: environment.apiPath + '/countries??type={type}',
				find: environment.apiPath + '/countries??type={type}',
				create: environment.apiPath + '/countries??type={type}',
				delete: environment.apiPath + '/countries??type={type}',
			},
			cities: {
				list: environment.apiPath + '/countries/{country_id}cities?type={type}',
				find: environment.apiPath + '/cities??type={type}',
				create: environment.apiPath + '/cities??type={type}',
				delete: environment.apiPath + '/cities??type={type}',
			},
		},
		evaluationForm: {
			create: `${environment.apiPath}/evaluation-form/`,
			getItem: `${environment.apiPath}/evaluation-form/{id}`,
			update: `${environment.apiPath}/evaluation-form/{id}`
		}
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login:   `${environment.apiPath}/auth/login/`,
		forgetPassword:   `${environment.apiPath}/users/forget-password/`,
		restPassword:   `${environment.apiPath}/users/{id}/reset-password?token={token}`
	},
	categories: {
		getAll: `${environment.apiPath}/evaluation-form-categories/`
	}
};
