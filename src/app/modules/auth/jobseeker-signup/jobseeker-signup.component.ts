import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { AuthService } from '../auth.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { environment } from 'src/environments/environment';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { SignupData, User, UserData } from '@shared/models/user.model';

@Component({
	selector: 'hyr-jobseeker-signup',
	templateUrl: './jobseeker-signup.component.html',
	styleUrls: ['./jobseeker-signup.component.scss'],
})
export class JobseekerSignupComponent implements OnInit {
	errorMsg = '';
	isLoading = false;
	registrationFormId: string | null = '';
	registrationFormData: RegistrationForm | undefined;
	isUaePass = false;

	constructor(
		private authService: AuthService,
		private router: Router,
		private toastService: ToastService,
		private translationService: TranslateService,
		private route: ActivatedRoute,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.registrationFormId = this.route.snapshot.queryParamMap.get('id');

		if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.router.navigate([this.currentUserService.getUserDefaultPage()]);
		}

		if (this.registrationFormId) {
			this.getRegistrationFormMainData(this.registrationFormId);
		}
		this.isUaePass = !!this.route.snapshot.queryParams?.token;
	}

	signupFormSubmitted = (loginData: any) => {
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise.execute(environment.recaptchaSiteKey, { action: 'SIGNUP' }).then((token: any) => {
				loginData.token = token;
				this.submitSignup(loginData);
			});
		});
	};

	submitSignup = (signupData: any) => {
		this.isLoading = true;
		if (this.registrationFormId) {
			signupData.registration_form = this.registrationFormId;
		}
		signupData.uae_pass_token = this.route.snapshot.queryParams?.token;
		if (signupData.uae_pass_token) {
			this.signupJobseeker(signupData);
		} else {
			this.encryptPasswords(signupData);
		}
	};

	signupJobseeker(signupData: SignupData): void {
		this.authService.signupJobseeker(signupData).subscribe(
			(userData: UserData | User) => {
				if ('token' in userData && userData?.token) {
					this.toastService.show(
						this.translationService.instant('signup.account_created_and_linked_with_uae_pass'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.authService.onLoginPassed();
				} else {
					this.toastService.show(this.translationService.instant('signup.created_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					// redirect to login after success
					setTimeout(() => {
						this.isLoading = false;
						this.router.navigate(['/auth']);
					}, REDIRECT_AFTER_TIME);
				}
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	}

	encryptPasswords(signupData: SignupData): void {
		this.authService.getCryptoSettings().subscribe(encryptionSettings => {
			signupData.password = this.authService.encryptValue({
				value: signupData.password,
				cryptoSettings: encryptionSettings,
			});
			signupData.password_confirmation = this.authService.encryptValue({
				value: signupData.password_confirmation,
				cryptoSettings: encryptionSettings,
			});

			this.signupJobseeker(signupData);
		});
	}

	getRegistrationFormMainData(registrationFormId: string): void {
		this.authService.getRegistrationFormMainData(registrationFormId).subscribe((data: RegistrationForm) => {
			this.registrationFormData = data;
		});
	}
}
