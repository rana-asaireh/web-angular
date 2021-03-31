export interface Jobseeker {
	_id: string;
	first_name: string;
	last_name: string;
	country: string;
	city: string;
	profile_picture: string;
	work_experiences: any[];
}

export interface JobPost {
	_id: string;
	title: string;
	recruiters: string[];
	recruiters_size: number;
}

export interface JobApplication {
	jobseeker: Jobseeker;
	job_post: JobPost;
	_id: string;
	created_at: Date;
}

export interface OnlineMeeting {
	_id: string;
	link: string;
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

export interface Details {
	_id: string;
	type: string;
	duration: number;
	time: Date;
	timezone: string;
	online_meetings: OnlineMeeting[];
	evaluation_form: string;
	created_at: Date;
	updated_at: Date;
	response?: Response;
}

export interface OnlineMeeting2 {
	_id: string;
	link: string;
	created_at: Date;
	updated_at: Date;
}

export interface Slot {
	_id: string;
	type: string;
	duration: number;
	time: Date;
	timezone: string;
	online_meetings: OnlineMeeting2[];
	evaluation_form: string;
	created_at: Date;
	updated_at: Date;
}

export interface InterviewObj {
	_id: string;
	type: string;
	details: Details;
	slots: Slot[];
	created_at: Date;
	interviewers: any[];
}

export interface Interview {
	_id: string;
	job_application: JobApplication;
	interview: InterviewObj;
}
