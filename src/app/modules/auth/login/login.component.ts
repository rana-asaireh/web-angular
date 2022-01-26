import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { environment } from 'src/environments/environment';
@Component({
	selector: 'hyr-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
	isLoading = false;
	errorMsg = '';
	returnUrl = '';

	constructor(
		private authService: AuthService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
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

	submitLogin = (loginData: any) => {
		this.isLoading = true;
		this.errorMsg = '';
		this.authService.login(loginData).subscribe(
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
				this.errorMsg = this.translateService?.instant(error?.error?.message || '');
				if (error?.error?.errors?.length) {
					error?.error?.errors.forEach((er: any, index: number) => {
						// limit mat errors to 3 at once
						if (index <= 2) {
							this.errorMsg +=
								'<br>' + (index + 1) + '. ' + this.translateService?.instant(er?.msg || '');
						}
						return;
					});
				}
			},
		);
	};

	loginFormSubmitted = (loginData: any) => {
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise.execute(environment.recaptchaSiteKey, { action: 'LOGIN' }).then((token: any) => {
				loginData.token = token;
				this.submitLogin(loginData);
			});
		});
	};
}
