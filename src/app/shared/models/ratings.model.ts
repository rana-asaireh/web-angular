import { User } from './user.model';

export interface Rating {
	comment: string;
	by: User[] | string;
	rating: number;
}
