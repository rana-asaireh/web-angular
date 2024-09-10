import { Injectable } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class RecaptchaService {
	private scriptLoaded = false;
	isCloudflareRecaptcha = false;

	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.isCloudflareRecaptcha = this.websiteSettingsService.getWebsiteSettings().switch_to_cloudflare_recaptcha;
	}

	loadScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (this.scriptLoaded) {
				resolve();
				return;
			}
			if (this.isCloudflareRecaptcha) {
				this.initializeDivTagForCloudflareRecaptcha();
				return;
			}

			const script = document.createElement('script');
			script.src = `https://www.google.com/recaptcha/enterprise.js?render=${environment.recaptchaSiteKey}`;
			script.onload = () => {
				this.scriptLoaded = true;
				resolve();
			};
			script.onerror = error => reject(error);

			document.body.appendChild(script);
		});
	}

	initializeDivTagForCloudflareRecaptcha(): void {
		const div = document.createElement('div');
		div.id = 'example-container';
		div.className = 'd-none';
		document.body.appendChild(div);
		this.scriptLoaded = true;
	}

	removeRecaptchaScript(): void {
		if (!this.isCloudflareRecaptcha) {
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
			if (this.isCloudflareRecaptcha) {
				turnstile.ready(function () {
					turnstile.render('#example-container', {
						sitekey: environment.cloudFlareRecaptchaSiteKey,
						action,
						callback(token: string) {
							resolve({ token });
						},
					});
				});
			} else {
				grecaptcha.enterprise.ready(() => {
					grecaptcha.enterprise
						.execute(environment.recaptchaSiteKey, { action })
						.then((recaptchaToken: string) => {
							resolve({ token: recaptchaToken });
						});
				});
			}
		});
	}
}
