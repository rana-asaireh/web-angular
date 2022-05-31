import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';

export enum actions {
	disableMultiFactorAuthentication,
	verifyMultiFactorAuthentication,
}

@Component({
	selector: 'hyr-multi-factor-authentication-modal',
	templateUrl: './multi-factor-authentication-modal.component.html',
	styleUrls: ['./multi-factor-authentication-modal.component.scss'],
})
export class MultiFactorAuthenticationModalComponent implements OnInit {
	header: string = this.translateService.instant('login.mfa_header');
	qrCode = '';
	user: any = '';
	bodyParagraph: any = this.translateService.instant(this.qrCode ? 'login.scan_qr_Code' : 'login.enter_code');
	formGroup = new FormGroup({});
	action: actions = actions.verifyMultiFactorAuthentication;
	constructor(
		public modal: NgbActiveModal,
		private authService: AuthService,
		private translateService: TranslateService,
	) {}
	multiFactorAuthenticationCode: DynamicInput = {
		key: 'multi_factor_authentication_code',
		label: 'login.mfa_label',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
		},
	};
	ngOnInit(): void {}
	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			if (this.action === actions.verifyMultiFactorAuthentication) {
				this.authService
					.verifyCode({ formGroup: this.formGroup.value, user_id: this.user._id })
					.subscribe(() => {
						this.modal.close({ action: 'enabled' });
					});
			} else if (this.action === actions.disableMultiFactorAuthentication) {
				this.authService
					.disableMultiFactorAuthentication({ formGroup: this.formGroup.value, user_id: this.user._id })
					.subscribe(() => {
						this.modal.close({ action: 'disabled' });
					});
			}
		}
	}
}
