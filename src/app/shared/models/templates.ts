import { TranslationDropdownValue } from './translations.model';

export interface AlertTemplate {
	email_variables: string[];
	_id: string;
	name: string;
	lang?: string;
	created_at?: Date;
	updated_at?: Date;
	subject: string;
	content: string;
	translations?: Translation;
	email_enabled?: boolean;
	notification_enabled?: boolean;
	notification_title?: string;
	notification_content?: string;
	category?: string;
	is_delay?: boolean;
	delay?: string;
	pre_defined?: boolean;
	action?: string;
	deleted?: boolean;
	notification_translations?: Translation;
	sms_translations?: Translation;
	is_delay_hidden?: boolean;
	schedule_email_enabled?: boolean;
	schedule_email_config?: {
		when?: string;
		reference_point?: string;
		days?: number;
		hours?: number;
	};
}

export interface CustomEmail {
	email: string;
	action: string;
	name: string;
}

export interface AlertTemplatesResponse {
	docs: AlertTemplate[];
}

export interface SmsTemplate extends AlertTemplate {
	sms_content?: string;
	sms_enabled?: boolean;
	sms_translations?: Translation;
}

export interface Translation {
	[key: string]: TranslationDropdownValue;
}

export interface AlertTemplateGroup {
	[groupName: string]: AlertTemplate[];
}
