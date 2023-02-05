import { WithFullName } from '@shared/models/with-full-name.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { JobPost } from './job-post-item.model';
import { JobSeeker } from './applicant';
import { RoutingDoc } from '@shared/models/routing-doc';
import { Applicant } from './applicant';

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
export interface Approver {
	_id: string;
	approver: {
		_id: string;
		roles: string[];
		admin_org_structures: string[];
		login_count: number;
		confirmed: boolean;
		multi_factor_authentication_secret_token: any;
		multi_factor_authentication_enabled: boolean;
		login_attempts_counter: number;
		deleted: boolean;
		type: string;
		first_name: string;
		last_name: string;
		email: string;
		phone_number: string;
		created_at: Date;
		job_title: string;
		reset_password_token: any;
		org_structures: any[];
		updated_at: Date;
		encryption: string;
		last_activity_date: Date;
		full_name: string;
		__v: number;
		password: string;
		last_login_date: Date;
		last_sign_in_ip: string;
	};
	approved: number;
	order: number;
	shared_at: Date;
	action_at: Date;
	action_by: string;
	pad_signature: string;
	reason: string;
	signature_image: string;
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
	job_seeker: JobSeeker;
	job_application: Applicant;
	org_structure: string;
	recruiters: string[];
	hiring_managers: string[];
	approvers: Approver[];
	stage: string;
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
}
