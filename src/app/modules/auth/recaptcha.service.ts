import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class RecaptchaService {
	private scriptLoaded = false;

	loadScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (this.scriptLoaded) {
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
		const script = document.querySelector(
			`script[src="https://www.google.com/recaptcha/enterprise.js?render=${environment.recaptchaSiteKey}"]`,
		);
		if (script) {
			script.remove();
			this.scriptLoaded = false; // Reset the flag in the service
		}
	}
}
