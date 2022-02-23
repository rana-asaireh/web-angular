import { WithFullName } from '@shared/models/with-full-name.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { JobPost } from './job-post-item.model';
import { JobSeeker } from './applicant';

export interface ApprovedByJobseeker {
	approved: number;
}

export interface OfferLetter {
	_id: string;
	name: string;
}

export interface SharedOffersModel {
	_id: string;
	approved_by_jobseeker: ApprovedByJobseeker;
	approved_by_approvers: number;
	offer_letter: OfferLetter;
	created_by: WithFullName;
	offer_file: string;
	createdAt: Date;
	updatedAt: Date;
	current_approver: string;
	job_post: JobPost;
	job_seeker: JobSeeker;
}

export interface SharedOffersModels extends PaginatedResponse {
	docs: SharedOffersModel[];
}
