import { WithFullName } from '@shared/models/with-full-name.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { JobPost } from './job-post-item.model';
import { JobSeeker } from './applicant';
import { RoutingDoc } from '@shared/models/routing-doc';
import { Applicant } from './applicant';
import { Stage } from './stages.model';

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
	routing_doc: RoutingDoc;
	created_by: WithFullName;
	offer_file: string;
	routing_doc_file: string;
	created_at: Date;
	updated_at: Date;
	current_approver: string[];
	job_post: JobPost;
	jobseeker: JobSeeker;
	job_application: Applicant;
	org_structure: string;
	recruiter: string[];
	stage: Stage;
	rejection_reason: string[];
}

export interface SharedOffersModels extends PaginatedResponse {
	docs: JobOffers[];
}
export interface JobOffers {
	job_post_number: number;
	count: number;
	data: SharedOffersModel[];
	_id: string;
	isLoading?: boolean;
}

export interface SharedFilter {
	page: number;
	status: number;
	job_title?: string;
	date_from?: string;
	date_to?: string;
}
