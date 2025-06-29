import { LogoTheme } from './web-site-settings.model';

export interface Theme extends ThemeColors {
	logo: LogoTheme;
	primary_color: string;
	secondary_color: string;
	heading_color: string;
	text_color: string;
	logo_redirect_url: string;
}

export interface ThemeColors {
	primary_color: string;
	secondary_color: string;
	heading_color: string;
	text_color: string;
}
