import { Component, OnInit } from '@angular/core';
import { JobSeekerSettingsService } from '../job-seeker-settings.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-change-password',
	templateUrl: './change-password.component.html',
	styleUrls: ['./change-password.component.scss'],
})
export class ChangePasswordComponent implements OnInit {
	constructor(
		private jobSeekerSettingsService: JobSeekerSettingsService,
		private toastService: ToastService,
		private translate: TranslateService,
	) {}
	isLoading = false;
	isPasswordUpdated = false;

	ngOnInit(): void {}

	submitResetPassword = (passwordData: any) => {
		this.isLoading = true;
		this.isPasswordUpdated = false;

		this.jobSeekerSettingsService
			.changePassword({
				old_password: passwordData.currentPassword,
				password: passwordData.password,
				confirmation_password: passwordData.confirmPassword,
			})
			.subscribe(
				() => {
					this.isPasswordUpdated = true;
					this.isLoading = false;
					// console.log(this.formGroup)
					this.toastService.show(this.translate.instant('job_seeker.password_changed_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
				error => {
					this.isLoading = false;
					if (error?.error?.errors) {
						this.toastService.show(this.translate.instant(error?.error?.errors[0]?.msg), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					}
				},
			);
	};
}
