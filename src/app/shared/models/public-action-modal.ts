import { Applicant } from './applicant';
import { HiringOfferModel } from './hiring-offer.model';
import { Admin, JobPostGETModel } from './job-post.model';

export interface PublicAction {
	job_application: Applicant;
	approver: Admin;
	action: string;
	offer: HiringOfferModel;
	job_post: JobPostGETModel;
}
export interface Approvers {
	apprverName: string;
	status: string;
}
