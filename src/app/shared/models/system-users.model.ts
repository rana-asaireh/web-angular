import { PaginatedResponse } from './paginated.model';

export interface UserEmail {
	type: string;
	_id: string;
	email: string;
}

export interface UsersEmailsData extends PaginatedResponse {
	docs: UserEmail[];
}
