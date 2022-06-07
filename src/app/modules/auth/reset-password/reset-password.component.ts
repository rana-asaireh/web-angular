import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute } from '@angular/router';
import { User } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
	actions,
	MultiFactorAuthenticationModalComponent,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';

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

	constructor(
		private authService: AuthService,
		private activatedRoute: ActivatedRoute,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		// Get user id, token from the link
		console.log(this.activatedRoute.snapshot.paramMap.get('id'));
		this.userId = this.activatedRoute.snapshot.paramMap.get('id');
		this.token = this.activatedRoute.snapshot.paramMap.get('token');
		this.actionType = this.activatedRoute.snapshot.queryParamMap.get('type');
		if (this.actionType === 'resetMultiFactorAuthentication') {
			this.authService
				.resetMultiFactorAuthentication({
					userId: this.userId,
					token: this.token,
				})
				.subscribe((data: { qrcode: string; user: User }) => {
					this.openMultiFactorAuthenticationModal(data, actions.verifyMultiFactorAuthentication);
				});
		}
	}

	openMultiFactorAuthenticationModal(data: any, action: actions): void {
		const model = this.modalService.open(MultiFactorAuthenticationModalComponent);
		model.componentInstance.qrCode = data?.qrcode;
		model.componentInstance.user = data?.user;
		model.componentInstance.action = action;
		model.result.then(() => {
			this.isMultiFactorAuthenticationUpdated = true;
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
