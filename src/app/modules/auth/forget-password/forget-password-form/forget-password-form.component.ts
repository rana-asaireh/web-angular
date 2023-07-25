import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { EventEmitter } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-forget-password-form',
	templateUrl: './forget-password-form.component.html',
	styleUrls: ['./forget-password-form.component.scss'],
})
export class ForgetPasswordFormComponent implements OnInit {
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Output() formSubmitted = new EventEmitter<any>();
	form: FormGroup = new FormGroup({});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'forget_password.your_email',
		validation: { required: true },
		config: { hideTopLabel: true },
	});
	formData: { emailType: string; email: string } = {
		emailType: '',
		email: '',
	};
	emailType: DynamicInput = {
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'emailType',
		label: '',
		config: {
			classes: 'mt-2',
			hideTopLabel: true,
			isNgbRadio: false,
			vertical: true,
			values: [{ value: 'resetPassword', label: 'reset_password.reset_password' }],
		},

		validations: { exists: true },
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		// generate the password form
		this.form = this.inputsGenerator.generateFormGroup([this.email]);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			if (
				Object.keys(data).length &&
				!data?.enable_multi_factor_authentication_through_email &&
				this.emailType.config
			) {
				// Push reset MFA option to email type when mfa through email is disabled.
				if (
					!this.emailType.config.values?.some((option: { value: string }) => {
						return option.value === 'resetMFA';
					})
				) {
					this.emailType.config.values = [
						{ value: 'resetMFA', label: 'reset_password.reset_multi_factor_code' },
						...this.emailType.config.values,
					];
				}
				// Used to reset the value of emailType incase websiteSettings at first is empty and executed the else clause
				this.form.controls.emailType.reset();
				this.emailType = { ...this.emailType };
			} else {
				// Incase mfa through email is enabled reset password is the only option so we need to select it by default.
				this.emailType.answer = ['resetPassword'];
			}
		});
	}

	// on submit forget password form will send the data to forget password page
	onSubmit = () => {
		this.formData = this.form.value;
		this.formData.emailType = this.formData.emailType;
		this.formSubmitted.emit(this.formData);
		this.isLoading = true;
	};
}
