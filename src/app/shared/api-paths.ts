import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login:   'http://localhost:8001/auth/login/',
		forgetPassword:   'http://localhost:8001/users/forget-password/',
		restPassword:   'http://localhost:8001/users/{id}/reset-password?token={token}',
	},
	categories: {
		getAll: 'http://localhost:8001/evaluation-form-categories/'
	}
};
