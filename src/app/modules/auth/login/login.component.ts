import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ReCaptchaV3Service } from 'ng-recaptcha';
import { Subscription } from 'rxjs';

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

	constructor(
		private authService: AuthService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private recaptchaV3Service: ReCaptchaV3Service,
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
	}

	submitLogin = (loginData: any, token: string) => {
		this.isLoading = true;
		this.errorMsg = '';
		this.authService.login(loginData, token).subscribe(
			() => {
				this.isLoading = false;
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
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};

	loginFormSubmitted = (loginData: any) => {
		if (this.recaptchaTokenSubscription) {
			this.recaptchaTokenSubscription.unsubscribe();
		}
		this.recaptchaTokenSubscription = this.recaptchaV3Service.execute('login').subscribe(token => {
			// TODO: send token to BE for verification
			console.log(token);
			this.submitLogin(loginData, token);
		});
	};

	ngOnDestroy(): void {
		if (this.recaptchaTokenSubscription) {
			this.recaptchaTokenSubscription.unsubscribe();
		}
	}
}
