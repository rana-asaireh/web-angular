import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AuthService } from '../../../auth.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
	selector: 'hyr-mfa-form',
	templateUrl: './mfa-form.component.html',
	styleUrls: ['./mfa-form.component.scss'],
})
export class MfaFormComponent implements OnInit {
	header: string = this.translateService.instant('login.mfa_header');
	qrCode = '';
	user: any = '';
	bodyParagraph: any = this.translateService.instant(this.qrCode ? 'login.scan_qr_Code' : 'login.enter_code');
	formGroup = new FormGroup({});
	constructor(
		public modal: NgbActiveModal,
		private authService: AuthService,
		private translateService: TranslateService,
	) {}
	mfaPin: DynamicInput = {
		key: 'mfa',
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
			this.authService.verifyCode({ formGroup: this.formGroup.value, user_id: this.user._id }).subscribe(data => {
				this.modal.close(data);
			});
		}
	}
}
