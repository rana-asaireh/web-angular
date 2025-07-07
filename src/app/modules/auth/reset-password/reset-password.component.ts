import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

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
	form: FormGroup = new FormGroup({});
	password: InputBase<string> = new TextBox({
		key: 'password',
		type: 'password',
		label: 'reset_password.password_v1',
		placeholder: 'reset_password.password_placeholder',
		validation: { required: true, min: 8 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'confirmPassword',
		type: 'password',
		label: 'reset_password.confirm_password',
		placeholder: 'reset_password.confirm_password_placeholder',
		validation: { required: true, shouldMatch: 'password', min: 8 },
	});
	formData = {};
	withLogOut = false;

	constructor(
		private authService: AuthService,
		private activatedRoute: ActivatedRoute,
		private inputsGenerator: InputsGeneratorService,
		private router: Router,
	) {}

	ngOnInit(): void {
		// generate the reset password form
		this.form = this.inputsGenerator.generateFormGroup([this.password, this.confirmPassword]);
		// Get user id, token from the link
		this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.withLogOut = !!this.activatedRoute.snapshot.queryParamMap.get('with_logout');
		this.validateToken();
	}

	validateToken(): void {
		this.isLoading = true;
		this.authService.validateResetPassword({ id: this.userId || '', token: this.token || '' }).subscribe(
			() => {
				this.isLoading = false;
			},
			() => {
				this.router.navigate(['/auth']);
			},
		);
	}

	submitResetPassword = (passwordData: any) => {
		this.isLoading = true;
		this.isPasswordUpdated = false;
		this.errorMsg = '';
		this.authService.getCryptoSettings().subscribe(encryptionSettings => {
			this.authService
				.resetPassword({
					password: this.authService.encryptValue({
						value: passwordData.password,
						cryptoSettings: encryptionSettings,
					}),
					password_confirmation: this.authService.encryptValue({
						value: passwordData.confirmPassword,
						cryptoSettings: encryptionSettings,
					}),
					userId: this.userId,
					token: this.token,
					withLogOut: this.withLogOut,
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
		});
	};

	// on submit reset password form will send the data to reset password page
	onSubmit = () => {
		this.isLoading = true;
		this.formData = this.form.value;
		this.submitResetPassword(this.formData);
	};
}
