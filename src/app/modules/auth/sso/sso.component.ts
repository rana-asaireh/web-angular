import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LOGIN_PROVIDERS } from '@shared/constants/general';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from '../auth.service';
import { ActiveService } from '@shared/models/service-provider.model';

@Component({
	selector: 'hyr-sso',
	templateUrl: './sso.component.html',
	styleUrls: ['./sso.component.scss'],
})
export class SsoComponent implements OnInit {
	returnUrl = '';
	websiteSettings!: WebsiteSettings;

	constructor(
		private authService: AuthService,
		private serviceProviderService: ServiceProviderService,
		private activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.returnUrl = this.activatedRoute.snapshot.queryParams.returnUrl || '';
		this.handleSsoCallback();
	}

	handleSsoCallback(): void {
		this.serviceProviderService.getPublicLoginProviders().subscribe((providers: ActiveService[]) => {
			const ssoProvider = providers.find(({ name }) => name === LOGIN_PROVIDERS.SSO);
			if (!ssoProvider) {
				this.goBackToLogin();
				return;
			}

			this.authService.initSso(ssoProvider).subscribe(
				() => {
					this.authService.ssoLogin({ ssoProvider, websiteSettings: this.websiteSettings }).subscribe(
						userData => {
							if (userData) {
								this.authService.onLoginPassed(this.returnUrl);
							}
						},
						() => {
							this.goBackToLogin();
						},
					);
				},
				() => {
					this.goBackToLogin();
				},
			);
		});
	}

	goBackToLogin(): void {
		this.router.navigate(['/auth'], {
			queryParams: this.returnUrl ? { returnUrl: this.returnUrl } : {},
			replaceUrl: true,
		});
	}
}
