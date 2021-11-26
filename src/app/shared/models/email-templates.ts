export interface EmailTemplate {
	email_variables: string[];
	_id: string;
	name: string;
	lang?: string;
	subject: string;
	content: string;
	sms_content?: string;
	sms_enabled?: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}
