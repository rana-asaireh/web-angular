import { DynamicInput } from './dynamic-input.model';
import { PaginatedResponse } from './paginated.model';
import { User } from './user.model';

export interface Assessment {
	_id?: string;
	name?: string;
	time?: number;
	score?: number;
	pass_score?: number;
	description?: string;
	questions: AssessmentQuestion[];
	deleted?: boolean;
	created_at?: string;
	created_by?: {
		at: string;
		first: string;
	};
	answer?: string;
}

export interface AssessmentQuestion {
	_id?: string;
	title?: string;
	type?: string;
	time?: number;
	weight?: number;
	config?: { skip_question: boolean; back_question: boolean };
	options?: AssessmentAnswer[];
	input_definition?: DynamicInput;
	start_at?: Date;
}

export interface AssessmentAnswer {
	_id?: string;
	value: string;
	is_correct_answer: boolean;
}

export interface AssessmentList extends PaginatedResponse {
	docs: Assessment[];
}

export interface AssessmentSubmission {
	_id?: string;
	job_application?: string;
	jobseeker?: string;
	assessment?: Assessment;
	stage?: string;
	status?: string;
	start_time: Date;
	end_time: Date;
	start_at?: Date;
	end_at?: Date;
	timezone: string;
	response: SubmissionResponse;
	current_question: number;
	number_of_questions: number;
	answers?: AssessmentSubmissionAnswer[];
	total_score?: number;
	active?: boolean;
	created_at?: string;
}

export interface SubmissionResponse {
	accepted: boolean;
	response_by: User;
	at: Date;
	reason: string;
}

export interface AssessmentSubmissionAnswer {
	question: AssessmentQuestion;
	answer: string;
	score: number;
	start_at: Date;
	end_at: Date;
	is_correct_answer: boolean;
}
