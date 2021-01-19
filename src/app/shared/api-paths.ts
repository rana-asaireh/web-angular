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
				list: environment.apiPath + '/sectors',
				find: environment.apiPath + '/sectors',
				create: environment.apiPath + '/sectors',
				delete: environment.apiPath + '/sectors',
			},
			functionalAreas: {
				list: environment.apiPath + '/functional-areas',
				find: environment.apiPath + '/functional-areas',
				create: environment.apiPath + '/functional-areas',
				delete: environment.apiPath + '/functional-areas',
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
