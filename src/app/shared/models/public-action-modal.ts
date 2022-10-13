import { Applicant, InterviewSlotGET } from './applicant';
import { HireOfferModel } from './hiring-offer.model';
import { InterviewGETModel } from './interview.model';
import { Admin, JobPostGETModel } from './job-post.model';

export interface PublicAction {
	job_application: Applicant;
	approver: Admin;
	action_status: string;
	action: string;
	offer: HireOfferModel;
	job_post: JobPostGETModel;
	interview?: InterviewGETModel;
	interview_slot?: InterviewSlotGET;
}
export interface Approvers {
	apprverName: string;
	status: string;
}
