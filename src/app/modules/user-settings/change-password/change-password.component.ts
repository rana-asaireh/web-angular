import { Component, OnInit } from '@angular/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { JobSeekerSettingsService } from '../../job-seeker/settings/job-seeker-settings.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { AuthService } from '../../auth/auth.service';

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
		private authService: AuthService,
	) {}
	isLoading = false;
	isPasswordUpdated = false;

	ngOnInit(): void {}

	submitResetPassword = (passwordData: any) => {
		this.isLoading = true;
		this.isPasswordUpdated = false;
		this.authService.getCryptoSettings().subscribe(encryptionSettings => {
			this.jobSeekerSettingsService
				.changePassword({
					old_password: this.authService.encryptValue({
						value: passwordData.currentPassword,
						cryptoSettings: encryptionSettings,
					}),
					password: this.authService.encryptValue({
						value: passwordData.password,
						cryptoSettings: encryptionSettings,
					}),
					confirmation_password: this.authService.encryptValue({
						value: passwordData.confirmPassword,
						cryptoSettings: encryptionSettings,
					}),
				})
				.subscribe(
					() => {
						this.isPasswordUpdated = true;
						this.isLoading = false;
						this.toastService.show(this.translate.instant('job_seeker.password_changed_successfully'), {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					},
					_ => {
						this.isLoading = false;
					},
				);
		});
	};
}
