import { Applicant } from './applicant';
import { EvaluationFormGetModel } from './evaluation-forms.model';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { LocationGetModel } from './locations.model';

export interface OnlineMeeting {
	_id: string;
	link: string;
	passcode: string;
	created_at: Date;
	updated_at: Date;
}

export interface Response {
	_id: string;
	accepted: boolean;
	reason: string;
	created_at: Date;
	updated_at: Date;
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
	evaluation_form: string;
	created_at: Date;
	updated_at: Date;
	address?: string;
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
}

export interface By {
	first_name: string[];
	middle_name: string[];
	last_name: string[];
}

export interface Evaluation {
	evaluation_form: EvaluationFormGetModel;
	score: number;
	by: any;
}

export interface Interviewer {
	first_name: string;
	middle_name: string;
	last_name: string;
	_id: string;
}

export interface Evaluator {
	_id: string;
	first_name: string;
	last_name: string;
	middle_name: string;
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
	evaluators: Evaluator[];
	active: boolean;
	location: LocationGetModel;
}

export interface InterviewGETModelPaginated extends PaginatedResponse {
	docs: InterviewGETModel[];
}
