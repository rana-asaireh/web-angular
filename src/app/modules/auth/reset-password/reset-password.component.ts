import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-reset-password',
	templateUrl: './reset-password.component.html',
	styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
	isLoading = false;
	isPasswordUpdated = false;
	errorMsg = '';
	userId: string | null = '';
	token: string | null = '';
	actionType: string | null = '';
	isMultiFactorAuthenticationUpdated = false;

	constructor(private authService: AuthService, private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		// Get user id, token from the link
		this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.actionType = this.activatedRoute.snapshot.queryParamMap.get('actionType');
		if (this.actionType === 'resetMultiFactorAuthentication') {
			this.authService
				.resetMultiFactorAuthentication({
					userId: this.userId,
					token: this.token,
				})
				.subscribe(() => (this.isMultiFactorAuthenticationUpdated = true));
		}
	}

	submitResetPassword = (passwordData: any) => {
		this.isLoading = true;
		this.isPasswordUpdated = false;
		this.errorMsg = '';

		this.authService
			.resetPassword({
				password: passwordData.password,
				password_confirmation: passwordData.confirmPassword,
				userId: this.userId,
				token: this.token,
			})
			.subscribe(
				() => {
					this.isPasswordUpdated = true;
					this.isLoading = false;
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
	};
}
