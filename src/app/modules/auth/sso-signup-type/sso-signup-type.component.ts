import { Component, OnInit } from '@angular/core';
import { USER_TYPES } from '@shared/constants/users';
import { AuthService } from '../auth.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserData } from '@shared/models/user.model';

@Component({
	selector: 'hyr-sso-signup-type',
	templateUrl: './sso-signup-type.component.html',
	styleUrls: ['./sso-signup-type.component.scss'],
})
export class SsoSignupTypeComponent implements OnInit {
	userTypes = [
		{
			key: USER_TYPES.JOB_SEEKER,
			icon: 'ri-user-2-fill',
		},
		{
			key: USER_TYPES.ADMIN,
			icon: 'ri-user-settings-fill',
		},
	];
	returnUrl?: string;
	showSuccessMessage = false;
	ssoType!: string;
	loginFunctions: { [key: string]: ({ type }: { type: string }) => void } = {
		sso: ({ type }: { type: string }) => this.ssoLogin({ type }),
		saml: ({ type }: { type: string }) => this.samlLogin({ type }),
	};

	constructor(
		private authService: AuthService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initReturnUrl();
		this.initSsoType();
	}

	initReturnUrl(): void {
		this.returnUrl = this.activatedRoute.snapshot.queryParams.returnUrl || '';
	}

	initSsoType(): void {
		this.ssoType = this.activatedRoute.snapshot.params.type || '';
	}

	signupTypeClicked({ type }: { type: string }): void {
		this.loginFunctions[this.ssoType]({ type });
	}

	ssoLogin({ type }: { type: string }): void {
		const { accessToken } = this.activatedRoute.snapshot.queryParams;
		if (!accessToken) {
			this.toastService.showToastMessage({
				message: this.translateService.instant('login.sso_not_logged_in'),
				isWarning: true,
			});
			this.router.navigate(['/auth']);
			return;
		}

		this.authService
			.submitSsoLoginRequest({
				accessToken,
				userType: type,
			})
			.subscribe((userData: UserData) => {
				if (userData?.token) {
					this.authService.onLoginPassed();
				} else {
					this.showSuccessMessage = true;
				}
			});
	}

	samlLogin({ type }: { type: string }): void {
		this.authService
			.submitSamlLogin({
				samlResponseId: this.activatedRoute.snapshot.queryParams.samlResponseId,
				userType: type,
			})
			.subscribe((userData?: UserData) => {
				if (userData?.token) {
					this.authService.onLoginPassed();
				} else {
					this.showSuccessMessage = true;
				}
			});
	}
}
