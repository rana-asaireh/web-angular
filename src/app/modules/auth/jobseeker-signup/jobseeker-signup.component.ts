import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { AuthService } from '../auth.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RegistrationFormItemModel } from '@shared/models/registration-form-item.model';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'hyr-jobseeker-signup',
	templateUrl: './jobseeker-signup.component.html',
	styleUrls: ['./jobseeker-signup.component.scss'],
})
export class JobseekerSignupComponent implements OnInit {
	errorMsg = '';
	isLoading = false;
	registrationFormId: string | null = '';
	registrationFormData: RegistrationFormItemModel | undefined;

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
		this.authService.signupJobseeker(signupData).subscribe(
			() => {
				this.toastService.show(this.translationService.instant('signup.created_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				// redirect to login after success
				setTimeout(() => {
					this.isLoading = false;
					this.router.navigate(['/auth']);
				}, REDIRECT_AFTER_TIME);
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};

	getRegistrationFormMainData(registrationFormId: string): void {
		this.authService
			.getRegistrationFormMainData(registrationFormId)
			.subscribe((data: RegistrationFormItemModel) => {
				this.registrationFormData = data;
			});
	}
}
