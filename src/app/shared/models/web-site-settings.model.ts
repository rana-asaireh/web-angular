export interface WebsiteSettings {
	_id: string;
	company_name: string;
	company_website: string;
	internal_hiring_name: string;
	email_sender_name: string;
	email_sender_password: string;
	sms_api_sid: string;
	sms_api_username: string;
	zoom_api_key: string;
	zoom_api_secret: string;
	employer_registration: boolean;
	job_approval: boolean;
	default_currency: string;
	default_values?: any;
	show_national_id?: boolean;
}
