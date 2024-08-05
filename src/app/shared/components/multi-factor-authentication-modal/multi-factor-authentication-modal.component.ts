import { Component, HostListener } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { User } from '@shared/models/user.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { environment } from '../../../../environments/environment';
export enum actions {
	disableMultiFactorAuthentication,
	verifyMultiFactorAuthentication,
}

@Component({
	selector: 'hyr-multi-factor-authentication-modal',
	templateUrl: './multi-factor-authentication-modal.component.html',
	styleUrls: ['./multi-factor-authentication-modal.component.scss'],
})
export class MultiFactorAuthenticationModalComponent {
	qrCode = '';
	isLoading = false;
	user!: User;
	formGroup = new FormGroup({});
	action: actions = actions.verifyMultiFactorAuthentication;
	modalSchema: ModalWrapper = {
		title: 'login.mfa_header',
	};

	constructor(public modal: NgbActiveModal, private authService: AuthService) {}
	multiFactorAuthenticationCode: DynamicInput = {
		key: 'multi_factor_authentication_code',
		label: 'login.mfa_label',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
		},
	};

	@HostListener('document:keydown.enter')
	enterIsPressed(): void {
		this.submitForm();
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid && !this.isLoading) {
			this.isLoading = true;
			if (this.action === actions.verifyMultiFactorAuthentication) {
				grecaptcha.enterprise.ready(() => {
					grecaptcha.enterprise
						.execute(environment.recaptchaSiteKey, { action: 'VERIFY_TOKEN' })
						.then((token: string) => {
							this.authService
								.verifyCode({ formGroup: this.formGroup.value, user_id: this.user._id, token })
								.subscribe(
									({ code }: { code: string }) => {
										const userCode = this.authService.decrypt(code);
										if (userCode === this.formGroup.value.multi_factor_authentication_code) {
											this.isLoading = false;
											this.modal.close({ action: 'enabled' });
										}
									},
									() => {
										this.isLoading = false;
									},
								);
						});
				});
			} else if (this.action === actions.disableMultiFactorAuthentication) {
				this.authService
					.disableMultiFactorAuthentication({ formGroup: this.formGroup.value, user_id: this.user._id })
					.subscribe(
						() => {
							this.isLoading = false;
							this.modal.close({ action: 'disabled' });
						},
						() => {
							this.isLoading = false;
						},
					);
			}
		}
	}
}
