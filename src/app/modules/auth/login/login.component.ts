import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
	isLoading = false;
	errorMsg = '';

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
		}
	}

	submitLogin = (loginData: any) => {
		this.isLoading = true;
		this.errorMsg = '';

		// TODO:: we should discuss adding guard to prevent not complete user from entering the syatem
		this.authService.login(loginData).subscribe(
			() => {
				this.isLoading = false;

				// get user type
				const userType = this.currentUserService.getUserType();

				switch (userType) {
					case 'Admin':
						this.router.navigate(['/admin/users']);
						break;
					case 'Jobseeker':
						if (this.currentUserService.isProfileCompleted()) {
							this.router.navigate(['/job-seeker/jobs']);
						} else {
							this.router.navigate(['/job-seeker']);
						}
						break;
				}
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};
}
