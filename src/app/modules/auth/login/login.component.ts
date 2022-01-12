import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { Subscription } from 'rxjs';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ServiceProvider } from '@shared/models/service-provider.model';

@Component({
	selector: 'hyr-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
	isLoading = false;
	errorMsg = '';
	returnUrl = '';
	recaptchaTokenSubscription!: Subscription;
	loginProviders: ServiceProvider[] = [];

	constructor(
		private authService: AuthService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private recaptchaV3Service: ReCaptchaV3Service,
		private serviceProviderService: ServiceProviderService,
	) {}

	ngOnInit(): void {
		const confirmationToken = this.activatedRoute.snapshot.paramMap.get('confirmation-token');
		this.returnUrl = this.activatedRoute.snapshot.queryParams.returnUrl || '';
		if (confirmationToken) {
			this.authService.confirmAccount(confirmationToken).subscribe(
				(result: { confirmed: boolean }) => {
					if (result.confirmed) {
						this.toastService.show(this.translateService.instant('login.confirmation_success'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					}
				},
				() => {},
			);
		} else if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.router.navigate([this.currentUserService.getUserDefaultPage()]);
		}
		const type = this.activatedRoute.snapshot.queryParams.type;
		if (type === 'linkedin') {
			this.linkedinLogin(this.activatedRoute.snapshot.queryParams.code);
		}
		this.serviceProviderService.getPublicLoginProviders().subscribe(data => {
			this.loginProviders = data;
		});
		const onFacebookLogin = 'onFacebookLogin';
		window[onFacebookLogin] = this.onFacebookLogin;
	}

	submitLogin = (loginData: any) => {
		this.isLoading = true;
		this.errorMsg = '';
		this.authService.login(loginData).subscribe(
			() => {
				this.isLoading = false;
				this.onLoginPassed();
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};

	onLoginPassed = (): void => {
		if (this.returnUrl) {
			this.router.navigate([this.returnUrl]).then(
				success => {
					if (!success) {
						this.router.navigate([this.currentUserService.getUserDefaultPage()]);
					}
				},
				() => {
					this.router.navigate([this.currentUserService.getUserDefaultPage()]);
				},
			);
		} else {
			this.router.navigate([this.currentUserService.getUserDefaultPage()]);
		}
	};

	loginFormSubmitted = (loginData: any) => {
		if (this.recaptchaTokenSubscription) {
			this.recaptchaTokenSubscription.unsubscribe();
		}
		this.recaptchaTokenSubscription = this.recaptchaV3Service.execute('login').subscribe(token => {
			loginData.token = token;
			this.submitLogin(loginData);
		});
	};

	linkedinLogin = (code: string): void => {
		this.isLoading = true;
		this.authService.linkedinLogin(code).subscribe(
			() => {
				this.onLoginPassed();
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};

	onFacebookLogin = (): void => {
		this.isLoading = true;
		FB.getLoginStatus((response: any) => {
			if (response.status === 'connected') {
				this.authService.facebookLogin(response.authResponse.accessToken).subscribe(
					() => {
						this.onLoginPassed();
					},
					error => {
						this.isLoading = false;
						this.errorMsg = error?.error?.message;
					},
				);
			}
		});
	};

	ngOnDestroy(): void {
		if (this.recaptchaTokenSubscription) {
			this.recaptchaTokenSubscription.unsubscribe();
		}
	}
}
