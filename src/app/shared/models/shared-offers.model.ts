import { WithFullName } from '@shared/models/with-full-name.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { JobPost } from './job-post-item.model';
import { JobSeeker } from './applicant';
import { RoutingDoc } from '@shared/models/routing-doc';
import { Applicant } from './applicant';
import { User } from '@shared/models/user.model';
import { Stage } from './stages.model';
import { Admin } from './admin.model';
import { OnsiteInvitationModel } from '@shared/models/hiring-offer.model';

export interface ApprovedByJobseeker {
	approved: number;
	shared_at: Date;
	action_at: Date;
	joining_date: Date;
	pad_signature: string;
	reason: string;
	signature_image: string;
}

export interface OfferLetter {
	_id: string;
	name: string;
}
export interface Approver extends ApprovedByJobseeker {
	_id: string;
	approver: (User & {
		multi_factor_authentication_secret_token: any;
		login_attempts_counter: number;
		type: string;
		org_structures: any[];
		encryption: string;
		last_activity_date: Date;
		password: string;
	})[];

	order: number;
	action_by: Admin;
	auto_approve: boolean;
	delegatee: Admin;
}

export interface SharedOffersModel {
	_id: string;
	approvers_first: boolean;
	approvers_updated: boolean;
	shared_with_approvers: boolean;
	shared_with_candidate: boolean;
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
	recruiters: string[];
	hiring_managers: string[];
	approvers: Approver[];
	stage: Stage;
	offer_letter_content?: string;
	routing_doc_content?: string;
	rejection_reason: string[];
	expiry_date: Date;
	onsite_invitation?: OnsiteInvitationModel;
}

export interface SharedOffersModels extends PaginatedResponse {
	docs: JobOffers[];
}
export interface JobOffers {
	job_post_number: number;
	publishing_date: Date;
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
