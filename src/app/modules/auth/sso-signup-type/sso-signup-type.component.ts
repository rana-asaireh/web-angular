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

	constructor(
		private authService: AuthService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initReturnUrl();
	}

	initReturnUrl(): void {
		this.returnUrl = this.activatedRoute.snapshot.queryParams.returnUrl || '';
	}

	signupTypeClicked({ type }: { type: string }): void {
		const accessToken = this.authService.getSsoAccessToken();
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
}
