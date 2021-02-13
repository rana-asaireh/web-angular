import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-signup-form',
	templateUrl: './signup-form.component.html',
	styleUrls: ['./signup-form.component.scss'],
})
export class SignupFormComponent implements OnInit {
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Output() formSubmitted = new EventEmitter<any>();

	form: FormGroup = new FormGroup({});
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'signup.first_name',
		placeholder: 'signup.first_name_placeholder',
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'signup.last_name',
		placeholder: 'signup.last_name_placeholder',
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'signup.email',
		placeholder: 'signup.email_placeholder',
		validation: { required: true },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		label: 'signup.password',
		type: 'password',
		placeholder: 'signup.password_placeholder',
		validation: { required: true, min: 5 },
	});
	confirmPassword: InputBase<string> = new TextBox({
		key: 'password_confirmation',
		label: 'signup.confirm_password',
		placeholder: 'signup.confirm_password_placeholder',
		type: 'password',
		validation: { required: true, min: 5, shouldMatch: 'password' },
	});

	formData = {};

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		// generate the signup form
		this.form = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.password,
			this.confirmPassword,
		]);
	}

	// on submit signup form will send the data to signup page
	onSubmit = () => {
		this.formData = this.form.value;
		this.formSubmitted.emit(this.formData);
		this.isLoading = true;
	};
}
