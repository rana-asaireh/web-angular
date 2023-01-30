import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';
import { MicrosoftTokenResponse } from '@shared/models/microsoft.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class MicrosoftService {
	constructor(private http: HttpClient) {}

	redirectToLogin(websiteSettings: WebsiteSettings): void {
		window.location.href = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${
			websiteSettings.microsoft_settings.required_fields?.client_id
		}&scope=${websiteSettings.microsoft_settings.required_fields?.scope}&redirect_uri=${
			window.location.origin + window.location.pathname
		}&client-request-id=36d95f04-0dd6-4971-b331-55f9c69a6ccf&response_mode=query&response_type=code&x-client-SKU=msal.js.browser&x-client-VER=2.16.1&x-client-OS=&x-client-CPU=&client_info=1&code_challenge=TMl5OOHRzL0cqLwoIO1LPHf_ke5ISqtFMhpdhLJ8Kpw&code_challenge_method=S256&nonce=4380f20e-44ce-47ec-850d-41f8059b332b&state=eyJpZCI6IjJhNWY0MTYyLTQ1NTctNDVmMC05NjVlLWExMmU4NmY0ZDM1OCIsIm1ldGEiOnsiaW50ZXJhY3Rpb25UeXBlIjoicmVkaXJlY3QifX0%3D`;
	}

	generateAccessToken(code: string, websiteSettings: WebsiteSettings): Observable<MicrosoftTokenResponse> {
		const formData = new FormData();
		formData.append('code', code);
		formData.append('client_id', websiteSettings.microsoft_settings.required_fields?.client_id);
		formData.append('grant_type', 'authorization_code');
		formData.append('redirect_uri', window.location.origin + window.location.pathname);
		formData.append('scope', websiteSettings.microsoft_settings.required_fields?.scope);
		formData.append('code_verifier', 'K4QxOkV9UpEoGiPj8s7MiQ8HAEYtOH1cv2u1bxd5f5E');
		formData.append(SUPPRESS_ERRORS_FLAG, 'true');
		return this.http.post<MicrosoftTokenResponse>(
			'https://login.microsoftonline.com/common/oauth2/v2.0/token',
			formData,
		);
	}
}
