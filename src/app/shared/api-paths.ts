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
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login:   environment.apiPath +'/auth/login/',
		forgetPassword:   environment.apiPath +'/users/forget-password/',
		restPassword:   environment.apiPath +'/users/{id}/reset-password?token={token}',
	}
};
