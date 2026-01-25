import { AdminAccessRequestItem } from '@modules/v2/admin-access-requests/models/admin-access-request.model';
import { Applicant, ApplicantDocument } from './applicant';
import { HireOfferModel } from './hiring-offer.model';
import { InterviewGETModel } from './interview.model';
import { Admin, JobPostGETModel } from './job-post.model';
import { User } from './user.model';
import { viewerType } from 'ngx-doc-viewer';

export interface PublicAction {
	job_application: Applicant;
	approver: Admin;
	action_status: ActionStatus;
	action: string;
	offer: HireOfferModel;
	job_post: JobPostGETModel;
	interview?: InterviewGETModel;
	interview_slot?: InterviewGETModel;
	interviews?: InterviewGETModel[];
	documents?: ApplicantDocument[];
	admin_access_request?: AdminAccessRequestItem;
	selected_offer_documents?: OfferDocument[];
	can_view_offer_document?: boolean;
	evaluation_form_interviews?: InterviewGETModel[];
}
export interface Approvers {
	apprverName: string;
	status: string;
}

export interface ActionStatus {
	status: string;
	by: User;
	reason: string;
}

export interface OfferDocument {
	name: string;
	file: string;
	fileKey: string;
	type: string;
	mimetype: string;
	viewer: viewerType;
	isImg: boolean;
}
