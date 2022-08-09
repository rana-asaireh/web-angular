import { DropdownListItem } from './dropdown-list-item.model';
import { ActiveService } from './service-provider.model';
import { Currency } from './currency.model';
import { SocialMediaSettings } from './social-media-settings';
import { OnlineMeetingOption } from './online-meeting-option';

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
	default_currency_obj: Currency;
	default_values?: WebsiteSettingsDefaultValues;
	show_national_id?: boolean;
	head_scripts?: string;
	body_scripts?: string;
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
	dynamic_registration_form?: boolean;
	msteams_settings: ActiveService;
	sso_settings: ActiveService;
	job_seeker_can_see_stages: boolean;
	can_assign_recruiter: boolean;
	can_apply_candidate_to_job: boolean;
	prevent_candidate_from_apply_more_than_job: boolean;
	hidden_fields: string[];
	show_routing_docs?: boolean;
	can_recruiter_accept_interview: boolean;
	filter_by_org: boolean;
	acceptance_reason_required: boolean;
	profile_action_automated: boolean;
	allow_move_to_previous_stage: boolean;
	bayanati_settings?: {
		enabled: boolean;
	};
	default_language: string;
	add_job: boolean;
	multi_factor_authentication: boolean;
	social_media: SocialMediaSettings;
	targeted_org_structure_enabled: boolean;
	performance_measurement_enabled: boolean;
	show_candidate_document: boolean;
	online_meeting: OnlineMeetingOption;
	suggest_interview_date: boolean;
	interview_evaluation_approval_enabled: boolean;
	stage_templates_enabled: boolean;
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
