import { QUEUE_JOB_ACTION_TYPE, QUEUE_JOB_STATUS } from '@shared/constants/general';
import { User } from './user.model';
import { MaintenanceDetailsMessage } from './web-site-settings.model';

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
	message: MaintenanceDetailsMessage;
	user: string;
}

export interface QueueSocketCvPopulatingResponse {
	name: string;
	message_title: QUEUE_JOB_ACTION_TYPE;
	message_content: QueueCvPopulatingMessageContent;
}
export interface QueueCvPopulatingMessageContent {
	status: QUEUE_JOB_STATUS;
	cv_trace_id: string;
	jobseeker?: User;
	error?: {
		message: string;
		type: string;
	};
}

export interface Counters {
	total_job_applications: number;
	passed_job_applications: number;
	failed_job_applications: number;
}
