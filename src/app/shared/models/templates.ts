export interface AlertTemplate {
	email_variables: string[];
	_id: string;
	name: string;
	lang?: string;
	created_at?: Date;
	updated_at?: Date;
	subject: string;
	content: string;
	email_enabled?: boolean;
	notification_enabled?: boolean;
	notification_title?: string;
	notification_content?: string;
	category?: string;
	is_delay?: boolean;
	delay?: string;
}
export interface SmsTemplate extends AlertTemplate {
	sms_content?: string;
	sms_enabled?: boolean;
}

export interface AlertTemplateGroup {
	[groupName: string]: AlertTemplate[];
}
