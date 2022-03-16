import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EventEmitter } from '@angular/core';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { LOGIN_PROVIDERS } from '@shared/constants';
import { AuthService } from '../../auth.service';

@Component({
	selector: 'hyr-login-form',
	templateUrl: './login-form.component.html',
	styleUrls: ['./login-form.component.scss'],
})
export class LoginFormComponent implements OnInit {
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() loginProviders: ServiceProvider[] = [];
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() facebookLoginSubmitted = new EventEmitter<void>();
	form: FormGroup = new FormGroup({});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'login.email',
		validation: { required: true },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		label: 'login.password',
		type: 'password',
		validation: { required: true, min: 5 },
	});
	rememberMe: InputBase<boolean> = new Checkbox({
		value: true,
		key: 'rememberMe',
		label: 'login.remember_me',
		config: { hideTopLabel: true },
	});
	formData = {};
	LOGIN_PROVIDERS = LOGIN_PROVIDERS;

	constructor(private inputsGenerator: InputsGeneratorService, private authService: AuthService) {}

	ngOnInit(): void {
		// generate the login form
		this.form = this.inputsGenerator.generateFormGroup([this.email, this.password, this.rememberMe]);
	}

	// on submit login form will send the data to login page
	onSubmit = () => {
		if (this.form.valid) {
			this.formData = this.form.value;
			this.formSubmitted.emit(this.formData);
			this.isLoading = true;
		}
	};

	loginByProvider(loginProvider: ServiceProvider): void {
		if (this.isLoading) {
			return;
		}
		if (loginProvider.name === LOGIN_PROVIDERS.FACEBOOK) {
			this.facebookLoginSubmitted.emit();
		} else if (loginProvider.name === LOGIN_PROVIDERS.LINKEDIN) {
			window.location.href = `https://www.linkedin.com/uas/oauth2/authorization?response_type=code&client_id=${loginProvider.required_fields.client_id}&redirect_uri=${window.location.href}?type=linkedin&scope=r_liteprofile r_emailaddress`;
		} else if (loginProvider.name === LOGIN_PROVIDERS.SSO) {
			this.authService.loginToSSO();
		}
	}
}
