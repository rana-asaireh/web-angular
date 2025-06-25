import { PaginatedResponse } from '@shared/models/paginated.model';
import { User } from '@shared/models/user.model';

export interface BannedCandidateItem {
	_id: string;
	candidate_id: string;
	end_date: string | null;
	reason: string;
	created_at: string;
	updated_at: string;
	created_by: Partial<User>;
	updated_by: {
		at: string;
	};
}

export interface BannedCandidatePayload {
	candidate_id: string;
	end_date?: string;
	reason: string;
}

export interface BannedCandidatesResponse extends PaginatedResponse {
	docs: BannedCandidateItem[];
}
