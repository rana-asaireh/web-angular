import { Applicant } from './applicant';
import { HiringOfferModel } from './hiring-offer.model';
import { Admin } from './job-post.model';

export interface PublicAction {
	job_application: Applicant;
    approver: Admin
	action: string;
	offer: HiringOfferModel;
}
export interface Approvers {
    apprverName: string;
    status: string;
}

