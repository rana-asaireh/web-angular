import { User } from './user.model';

export interface Rating {
	comment: string;
	by: User;
	rating: number;
}

export interface RatingPayload {
	comment: string;
	rating: number;
}
