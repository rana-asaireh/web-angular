import { environment } from '../../environments/environment';

export const apiPaths = {
	translation: {
		sync: environment.apiPath + '/translation/sync',
	},
	auth: {
		// todo:: to be updated when environment works correctly
		login:   'http://localhost:8001/auth/login/'
	}
};
