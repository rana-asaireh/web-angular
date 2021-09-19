import { PaginatedResponse } from '@shared/models/paginated.model';
import { User } from './user.model';

export interface UsedRank {
	_id: string;
	jobseeker: User;
}

export interface UsedRanks extends PaginatedResponse {
	docs: UsedRank[];
}
