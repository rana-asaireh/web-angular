import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { EventEmitter } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-forget-password-form',
	templateUrl: './forget-password-form.component.html',
	styleUrls: ['./forget-password-form.component.scss'],
})
export class ForgetPasswordFormComponent implements OnInit {
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() isPasswordExpired = false;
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

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		// generate the password form
		this.form = this.inputsGenerator.generateFormGroup([this.email]);
		if (!this.isPasswordExpired) {
			this.emailType.config?.values?.push({ value: 'resetMFA', label: 'reset_password.reset_multi_factor_code' });
		}
	}

	// on submit forget password form will send the data to forget password page
	onSubmit = () => {
		this.formData = this.form.value;
		this.formData.emailType = this.formData.emailType;
		this.formSubmitted.emit(this.formData);
		this.isLoading = true;
	};
}
