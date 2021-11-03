import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { AuthService } from '../auth.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Component({
	selector: 'hyr-jobseeker-signup',
	templateUrl: './jobseeker-signup.component.html',
	styleUrls: ['./jobseeker-signup.component.scss'],
})
export class JobseekerSignupComponent implements OnInit {
	errorMsg = '';
	isLoading = false;
	constructor(
		private authService: AuthService,
		private router: Router,
		private toastService: ToastService,
		private translationService: TranslateService,
		private route: ActivatedRoute,
		private localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.getSelectedRegistrationForm();
	}

	getSelectedRegistrationForm(): void {
		const formId = this.route.snapshot.queryParamMap.get('id');
		if (formId) {
			this.localStorageService.setLocalStorageItem('formId', formId);
		}
	}

	submitSignup = (signupData: any) => {
		this.isLoading = true;
		if (this.localStorageService.getLocalStorageItem('formId')) {
			signupData.registration_form = this.localStorageService.getLocalStorageItem('formId');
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
}
