import { QUEUE_JOB_ACTION_TYPE, QUEUE_JOB_STATUS } from '@shared/constants/general';
import { User } from './user.model';

export interface SocketData {
	name: string;
	message_title: string;
	message_content: MessageContent;
}

export interface MessageContent {
	counters: Counters;
	source_stage: string;
	destination_stage: string;
	bulk_back_to_stage: boolean;
	job_post_id: string;
	status: QUEUE_JOB_STATUS;
}
export interface QueueSocketCvPopulatingResponse {
	name: string;
	message_title: QUEUE_JOB_ACTION_TYPE;
	message_content: QueueCvPopulatingMessageContent;
}
export interface QueueCvPopulatingMessageContent {
	status: QUEUE_JOB_STATUS;
	queue_job_id: string;
	jobseeker?: User;
	error?: string;
}

export interface Counters {
	total_job_applications: number;
	passed_job_applications: number;
	failed_job_applications: number;
}
