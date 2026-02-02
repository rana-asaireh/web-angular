import { Applicant, InterviewSlotGET, JobSeeker } from './applicant';
import { EvaluationFormGetModel } from './evaluation-forms.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { Admin } from './admin.model';
import { LocationGetModel } from './locations.model';
import { Evaluation } from './evaluation.model';
import { buttonType } from './button.model';
import { ExtraFieldValue } from './extra-field.model';
import { JobPostGETModel } from './job-post.model';
import { Pagination } from './pagination.model';
import { UserGroup } from './user.model';
import { EVALUATION_APPROVAL_STATUS } from '@shared/constants/general';
export interface OnlineMeeting {
	_id: string;
	link: string;
	passcode: string;
	created_at: Date;
	updated_at: Date;
	type: string;
}

export interface Response {
	_id: string;
	accepted: boolean;
	reason: string;
	created_at: Date;
	updated_at: Date;
	by?: InterviewByResponse;
	delegatee: Admin;
}
export interface InterviewByResponse {
	at: Date;
	name: string;
	user: string;
}
export interface SlotResponse {
	_id: string;
	accepted: boolean;
	created_at: Date;
	updated_at: Date;
}

export interface InterviewDetails {
	_id: string;
	type: string;
	duration: number;
	time: Date;
	timezone: string;
	online_meetings: OnlineMeeting[];
	created_at: Date;
	updated_at: Date;
	address?: LocationGetModel;
	response?: Response;
}

export interface Slot {
	_id: string;
	type: string;
	duration: number;
	time: Date;
	timezone: string;
	online_meetings: OnlineMeeting[];
	evaluation_form: string;
	created_at: Date;
	updated_at: Date;
	response?: SlotResponse;
	stage?: string;
}

export interface By {
	first_name: string[];
	middle_name: string[];
	last_name: string[];
}

export interface Interviewer {
	evaluation_form?: EvaluationFormGetModel;
	admins?: Admin[];
	interviewer: Admin;
	type?: string;
	require_all_interviewers_to_submit_evaluation?: boolean;
	interviewer_group: UserGroup;
	listener: boolean;
	refill_reasons_history?: { reason: string; date: Date }[];
	name?: string;
	_id: string;
}

export interface InterviewerGroup {
	admins: Admin[];
	name: string;
	_id: string;
}

export interface InterviewApprover {
	approver: Admin;
	by?: Admin;
	status: EVALUATION_APPROVAL_STATUS;
	reason?: string;
	at?: Date;
	delegatee?: Admin;
}

export interface InterviewActionFormDetails {
	interviewers: Interviewer[];
	slots: Slot[];
	ends_at: Date;
	type: string;
}

export interface InterviewGETModel extends InterviewSlotGET {
	_id: string;
	job_application: Applicant;
	interviewers: Interviewer[];
	type: string;
	details: InterviewDetails;
	slots: Slot[];
	created_at: string;
	jobseeker: JobSeeker;
	reschedule_suggestions: SuggestedDate;
	evaluation: Evaluation[];
	active: boolean;
	stage: string;
	approvers: InterviewApprover[];
	shared_with_approvers: boolean;
	evaluation_version?: { by: string; version: number; delegatee: Admin }[];
	reminder?: string;
	updated_at?: string;
	additional_information?: ExtraFieldValue[];
	job_post?: JobPostGETModel;
	status?: number;
}

export interface InterviewActions {
	key: string;
	label: string;
	icon: string;
	conditions: boolean;
	disabled: boolean;
	color?: string;
	popover?: boolean;
	withText?: boolean;
	type?: buttonType;
}
[] = [];
export interface RescheduleInterviewBody {
	action?: string;
	dates: Date[];
	timezone: string;
	reason: string;
}

export interface InterviewGETModelPaginated extends PaginatedResponse {
	docs: InterviewGETModel[];
}
export type interviewType = 'upcoming' | 'scheduled' | 'completed' | 'cancelled';

export interface SuggestedDate {
	status?: number;
	dates: Date[];
	by: string;
	timezone: string;
	stage: string;
	_id: string;
	reason?: string;
}

export interface InterviewerPayload {
	evaluation_form?: string;
	interviewer?: string;
	listener: boolean;
	interviewer_group?: {
		name: string;
		admins: string[];
		_id?: string;
	};
}
export type InterviewerSuggestedDate = { date: Date; timezone: string; interviewer: Interviewer };
export type InterviewerSuggestedDatesItem = {
	interviewer: Admin;
	interviewer_group?: UserGroup;
	admins?: Admin[];
	status: number;
	type?: string;
	require_all_interviewers_to_submit_evaluation?: boolean;
	suggested_dates: InterviewerSuggestedDate[];
	listener: boolean;
	evaluation_form: {
		_id: string;
		name: string;
	};
	_id: string;
	name: string;
};
export type interviewerSuggestedDatesList = InterviewerSuggestedDatesItem[];

export interface interviewTimeSlot {
	time: string;
	jobseeker?: string;
	application?: string;
}

export interface InterviewersListApiResponse extends Pagination {
	docs: Interviewer[];
}

export interface Interviewers extends Admin {
	admins?: Admin[];
}

export type SuggestedDateWithExtraField = SuggestedDate & { extra_fields?: { [key: string]: string | number } };
