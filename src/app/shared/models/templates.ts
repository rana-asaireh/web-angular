export interface EmailTemplate extends Template {
	subject: string;
	content: string;
	email_enabled?: boolean;
	notification_enabled?: boolean;
	notification_title?: string;
	notification_content?: string;
}

export interface SmsTemplate extends Template {
	sms_content?: string;
	sms_enabled?: boolean;
}

export interface Template {
	email_variables: string[];
	_id: string;
	name: string;
	lang?: string;
	createdAt?: Date;
	updatedAt?: Date;
}
