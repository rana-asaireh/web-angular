import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
	actions,
	MultiFactorAuthenticationModalComponent,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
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
	isMultiFactorAuthenticationUpdated = false;
	form: FormGroup = new FormGroup({});
	password: InputBase<string> = new TextBox({
		key: 'password',
		type: 'password',
		label: 'reset_password.password',
		validation: { required: true, min: 8 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'confirmPassword',
		type: 'password',
		label: 'reset_password.confirm_password',
		validation: { required: true, shouldMatch: 'password', min: 8 },
	});
	formData = {};

	constructor(
		private authService: AuthService,
		private activatedRoute: ActivatedRoute,
		private modalService: NgbModal,
		private inputsGenerator: InputsGeneratorService,
		private router: Router,
	) {}

	ngOnInit(): void {
		// generate the reset password form
		this.form = this.inputsGenerator.generateFormGroup([this.password, this.confirmPassword]);
		// Get user id, token from the link
		this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.actionType = this.activatedRoute.snapshot.queryParamMap.get('type');
		if (this.actionType === 'resetMultiFactorAuthentication') {
			this.authService
				.resetMultiFactorAuthentication({
					userId: this.userId,
					token: this.token,
				})
				.subscribe((data: { qr_code: string; user: User }) => {
					this.openMultiFactorAuthenticationModal(data, actions.verifyMultiFactorAuthentication);
				});
		}
	}

	openMultiFactorAuthenticationModal(data: { qr_code: string; user: User }, action: actions): void {
		const model = this.modalService.open(MultiFactorAuthenticationModalComponent, { centered: true });
		model.componentInstance.qrCode = data?.qr_code;
		model.componentInstance.user = data?.user;
		model.componentInstance.action = action;
		model.result.then(() => {
			this.router.navigateByUrl('/reset-success/mfa');
		});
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
					this.router.navigateByUrl('/reset-success/password');
					this.isLoading = false;
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
	};

	// on submit reset password form will send the data to reset password page
	onSubmit = () => {
		this.errorMsg = '';
		this.isLoading = true;
		this.formData = this.form.value;
		this.submitResetPassword(this.formData);
	};
}
