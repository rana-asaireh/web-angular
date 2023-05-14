import { WebsiteSettings } from '@shared/models/web-site-settings.model';

export interface TechnicalSettings {
	theme_settings: ThemeSettings;
	website_settings: WebsiteSettings;
}

export interface ThemeSettings {
	_id: string;
	logo: string;
	primary_color: string;
	secondary_color: string;
	heading_color: string;
	text_color: string;
	favicon: string;
}
