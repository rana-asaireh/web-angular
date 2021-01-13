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
};
