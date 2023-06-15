import { Injectable } from '@angular/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Injectable({
	providedIn: 'root',
})
export class MicrosoftService {
	constructor() {}

	redirectToLogin(websiteSettings: WebsiteSettings): void {
		window.location.href = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${
			websiteSettings.microsoft_settings.required_fields?.client_id
		}&scope=${websiteSettings.microsoft_settings.required_fields?.scope}&redirect_uri=${
			window.location.origin + window.location.pathname
		}&client-request-id=36d95f04-0dd6-4971-b331-55f9c69a6ccf&response_mode=query&response_type=code&x-client-SKU=msal.js.browser&x-client-VER=2.16.1&x-client-OS=&x-client-CPU=&client_info=1&code_challenge=TMl5OOHRzL0cqLwoIO1LPHf_ke5ISqtFMhpdhLJ8Kpw&code_challenge_method=S256&nonce=4380f20e-44ce-47ec-850d-41f8059b332b&state=eyJpZCI6IjJhNWY0MTYyLTQ1NTctNDVmMC05NjVlLWExMmU4NmY0ZDM1OCIsIm1ldGEiOnsiaW50ZXJhY3Rpb25UeXBlIjoicmVkaXJlY3QifX0%3D&client_secret=${
			websiteSettings.microsoft_settings.required_fields?.client_secret
		}`;
	}
}
