import { Applicant } from './applicant';
import { EvaluationFormGetModel } from './evaluation-forms.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { Admin } from './admin.model';
import { LocationGetModel } from './locations.model';
import { Reminder } from './reminders.model';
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

export interface Evaluation {
	_id: string;
	evaluation_form: EvaluationFormGetModel;
	score: number;
	by: Evaluator;
	submitted: boolean;
}

export interface Interviewer {
	evaluation_form: EvaluationFormGetModel;
	interviewer: Admin;
}

export interface Evaluator {
	_id: string;
	first_name: string;
	last_name: string;
	middle_name: string;
}

export interface InterviewApprover {
	approver: Admin;
	by?: Admin;
	status: number;
	reason?: string;
	at?: Date;
}

export interface InterviewGETModel {
	_id: string;
	job_application: Applicant;
	interviewers: Interviewer[];
	type: string;
	details: InterviewDetails;
	slots: Slot[];
	created_at: string;
	created_by: {
		_id: string;
		first_name: string;
		middle_name: string;
		last_name: string;
	};
	evaluation: Evaluation[];
	active: boolean;
	stage: string;
	approvers: InterviewApprover[];
	shared_with_approvers: boolean;
	reminder?: Reminder;
}

export interface InterviewGETModelPaginated extends PaginatedResponse {
	docs: InterviewGETModel[];
}
export type interviewType = 'upcoming' | 'scheduled' | 'completed' | 'cancelled';
