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
			educationLevels: {
				list: environment.apiPath + '/educational-levels?type={type}',
				find: environment.apiPath + '/educational-levels?type={type}',
				create: environment.apiPath + '/educational-levels?type={type}',
				delete: environment.apiPath + '/educational-levels?type={type}',
			},
		},
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login: 'http://localhost:8001/auth/login/',
		forgetPassword: 'http://localhost:8001/users/forget-password/',
		restPassword: 'http://localhost:8001/users/{id}/reset-password?token={token}',
	},
};
