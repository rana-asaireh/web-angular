



import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
	},
	files: {
		upload: 'http://localhost:8001/api/files/'
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login:   'http://localhost:8001/api/auth/login/',
		forgetPassword:   'http://localhost:8001/api/users/forget-password/',
		restPassword:   'http://localhost:8001/api/users/{id}/reset-password?token={token}',
	},
	categories: {
		getAll: 'http://localhost:8001/api/evaluation-form-categories/'
	},
	settings: {
		updateTheme: 'http://localhost:8001/api/theme-settings/',
		getTheme: 'http://localhost:8001/api/theme-settings/'
	}
};
