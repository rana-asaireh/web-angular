import { JobSeeker } from './applicant';
import { PaginatedResponse } from './paginated.model';

export interface SuggestedCandidate {
	_id: string;
	score: number;
	suggested_candidate_order: number;
	job_applications: any[];
	jobseekers: JobSeeker;
}

export interface SuggestedCandidates extends PaginatedResponse {
	docs: SuggestedCandidate[];
}
