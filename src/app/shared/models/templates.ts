export interface EmailTemplate extends Template {
	subject: string;
	content: string;
	email_enabled?: boolean;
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
