import { LogoTheme } from './web-site-settings.model';

export interface Theme {
	logo: LogoTheme;
	primary_color: string;
	secondary_color: string;
	heading_color: string;
	text_color: string;
}
