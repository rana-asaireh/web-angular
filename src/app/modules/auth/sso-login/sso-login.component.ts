import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LOGIN_PROVIDERS } from '@shared/constants/general';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { AuthService } from '../auth.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Component({
	selector: 'hyr-sso-login',
	templateUrl: './sso-login.component.html',
	styleUrls: ['./sso-login.component.scss'],
})
export class SsoLoginComponent implements OnInit {
	isLoading = true;
	errorMsg = '';

	constructor(
		private authService: AuthService,
		private serviceProviderService: ServiceProviderService,
		private activatedRoute: ActivatedRoute,
		private localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.loadLoginProviders();
	}

	loadLoginProviders(): void {
		this.serviceProviderService.getPublicLoginProviders().subscribe(providers => {
			const ssoProvider = providers.find(({ name }) => name === LOGIN_PROVIDERS.SSO);
			if (!ssoProvider) {
				this.isLoading = false;
				this.errorMsg = 'login.no_sso_provider_enabled';
				return;
			}

			const { redirectUrl } = this.activatedRoute.snapshot.queryParams;
			if (redirectUrl) {
				this.localStorageService.setSessionStorageItem('routeToRedirect', redirectUrl);
			}
			this.authService.initSso(ssoProvider).subscribe(() => {
				this.authService.loginToSSO();
			});
		});
	}
}
