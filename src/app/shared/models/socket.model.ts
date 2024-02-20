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
}

export interface Counters {
	total_job_applications: number;
	passed_job_applications: number;
	failed_job_applications: number;
}
