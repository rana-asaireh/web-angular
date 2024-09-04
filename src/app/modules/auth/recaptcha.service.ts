import { Injectable } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class RecaptchaService {
	private scriptLoaded = false;
	isRecaptchaDisabled = false;

	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.isRecaptchaDisabled = this.websiteSettingsService.getWebsiteSettings().disable_recaptcha;
	}

	loadScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (this.scriptLoaded || this.isRecaptchaDisabled) {
				resolve();
				return;
			}

			const script = document.createElement('script');
			script.src = `https://www.google.com/recaptcha/enterprise.js?render=${environment.recaptchaSiteKey}`;
			script.async = true;
			script.onload = () => {
				this.scriptLoaded = true;
				resolve();
			};
			script.onerror = error => reject(error);

			document.body.appendChild(script);
		});
	}

	removeRecaptchaScript(): void {
		if (!this.isRecaptchaDisabled) {
			const script = document.querySelector(
				`script[src="https://www.google.com/recaptcha/enterprise.js?render=${environment.recaptchaSiteKey}"]`,
			);
			if (script) {
				script.remove();
				this.scriptLoaded = false; // Reset the flag in the service
			}
		}
	}

	executeRecaptcha({ action }: { action: string }): Promise<{ token: string }> {
		return new Promise(resolve => {
			if (this.isRecaptchaDisabled) {
				resolve({ token: '' });
				return;
			}
			grecaptcha.enterprise.ready(() => {
				grecaptcha.enterprise.execute(environment.recaptchaSiteKey, { action }).then((recaptchaToken: any) => {
					resolve({ token: recaptchaToken });
				});
			});
		});
	}
}
