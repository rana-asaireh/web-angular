import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { EventEmitter } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';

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
	formData: { resetMultiFactorAuthentication: boolean; email: string } = {
		resetMultiFactorAuthentication: false,
		email: '',
	};
	resetMultiFactorAuthentication: DynamicInput = {
		key: 'resetMultiFactorAuthentication',
		label: 'login.reset_multi_factor_code',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true, classes: 'text-dark ' },
	};

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		// generate the password form
		this.form = this.inputsGenerator.generateFormGroup([this.email]);
	}

	// on submit forget password form will send the data to forget password page
	onSubmit = () => {
		this.formData = this.form.value;
		this.formData.resetMultiFactorAuthentication = !!this.formData.resetMultiFactorAuthentication;
		console.log(this.formData);
		this.formSubmitted.emit(this.formData);
		this.isLoading = true;
	};
}
