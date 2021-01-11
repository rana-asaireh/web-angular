import { Injectable } from '@angular/core';

interface UserSettings {
	theme: {
		colors: {
			white?: string;
			primary?: string;
			secondary?: string;
			success?: string;
			warning?: string;
			danger?: string;
			border?: string;
			headings?: string;
			text?: string;
			input?: string;
		};
	};
}

@Injectable({
	providedIn: 'root',
})
export class SettingsService {
	constructor() {}

	/* load user settings which contains theme */
	getUserSettings(): UserSettings {
		return {
			theme: {
				colors: {
					primary: '#35be19',
				},
			},
		};
	}
}
