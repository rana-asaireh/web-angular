import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UaePassUser, User, UserData } from '@shared/models/user.model';
import { AuthService } from '../../auth.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { RecaptchaService } from '../../recaptcha.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-uae-pass-modal',
	templateUrl: './uae-pass-modal.component.html',
	styleUrls: ['./uae-pass-modal.component.scss'],
})
export class UaePassModalComponent {
	@Input() user!: UaePassUser;
	@Input() companyName!: string;
	loading = false;

	constructor(
		public modal: NgbActiveModal,
		private router: Router,
		private authService: AuthService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private recaptchaService: RecaptchaService,
	) {}

	goToLogin(): void {
		this.modal.close();
		this.router.navigate([`/auth/uae-pass`], {
			queryParams: {
				token: this.user.access_token,
			},
		});
	}

	registerUser(): void {
		this.loading = true;
		this.recaptchaService.executeRecaptcha({ action: 'SIGNUP' }).then(({ token }) => {
			const signupData = {
				token,
				uae_pass_token: this.user.access_token,
				first_name: this.user.firstnameAR || this.user.firstnameEN,
				last_name: this.user.lastnameAR || this.user.lastnameEN,
				email: this.user.email,
				confirmation_date: yearMonthDay(generateDateObject(new Date())),
			};
			this.authService.signupJobseeker(signupData).subscribe(
				(userData: UserData | User) => {
					this.modal.close();
					if ('token' in userData && userData?.token) {
						this.authService.onLoginPassed();
					} else {
						this.toastService.show(this.translateService.instant('signup.created_successfully_new'), {
							classname: 'bg-success text-light',
						});
						// redirect to login after success
						setTimeout(() => {
							this.loading = false;
							this.router.navigate(['/auth']);
						}, REDIRECT_AFTER_TIME);
					}
				},
				error => {
					this.loading = false;
					this.toastService.show(error?.error?.message, {
						classname: 'bg-error text-lign',
					});
				},
			);
		});
	}
}
