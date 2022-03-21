import { DropdownListItem } from './dropdown-list-item.model';
import { ActiveService } from './service-provider.model';

export interface WebsiteSettings {
	_id: string;
	company_name: string;
	company_website: string;
	company_domain: string;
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
	default_values?: WebsiteSettingsDefaultValues;
	show_national_id?: boolean;
	script?: string;
	default_social_sharing_image?: string;
	main_site_title?: string;
	site_description?: string;
	site_keywords?: string[];
	logo: string;
	primary_color: string;
	secondary_color: string;
	heading_color: string;
	text_color: string;
	favicon: string;
	internal_database?: boolean;
	msteams_settings: ActiveService;
}

export interface WebsiteSettingsDefaultValues {
	_id: string;
	job_post_country_of_residence?: DropdownListItem;
	job_post_nationality?: DropdownListItem;
	job_post_sector?: DropdownListItem;
	jobseeker_country_of_residence?: DropdownListItem;
	jobseeker_nationality?: DropdownListItem;
	jobseeker_sector?: DropdownListItem;
	job_post_city?: DropdownListItem;
	job_post_visa_status?: DropdownListItem;
	interview_time_zone?: DropdownListItem;
}
