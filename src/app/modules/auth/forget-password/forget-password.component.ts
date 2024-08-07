import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { environment } from 'src/environments/environment';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EXTERNAL_PAGES_CONSTANTS } from '@shared/constants/general';
import { ActivatedRoute } from '@angular/router';
import { RecaptchaService } from '../recaptcha.service';
@Component({
	selector: 'hyr-forget-password',
	templateUrl: './forget-password.component.html',
	styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit, OnDestroy {
	isLoading = false;
	formSubmittedSuccessfully = false;
	errorMsg = '';
	form: FormGroup = new FormGroup({});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'login.email',
		placeholder: 'login.email_placeholder',
		validation: { required: true },
	});
	formData: { emailType: string; email: string } = {
		emailType: '',
		email: '',
	};
	PASSWORD = EXTERNAL_PAGES_CONSTANTS.PASSWORD;
	forgetWhat = '';

	constructor(
		private authService: AuthService,
		private inputsGenerator: InputsGeneratorService,
		private route: ActivatedRoute,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript().then();
		// generate the password form
		this.form = this.inputsGenerator.generateFormGroup([this.email]);
		const type = this.route.snapshot.paramMap.get('type');

		if (type === EXTERNAL_PAGES_CONSTANTS.PASSWORD) {
			this.forgetWhat = EXTERNAL_PAGES_CONSTANTS.PASSWORD;
		} else {
			this.forgetWhat = EXTERNAL_PAGES_CONSTANTS.MULTI_FACTOR;
		}
	}

	forgetPasswordSubmitted(forgetPasswordData: { email: string; emailType: string }): void {
		const data = {
			email: forgetPasswordData.email,
			token: '',
			emailType: forgetPasswordData.emailType,
		};
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise
				.execute(environment.recaptchaSiteKey, { action: 'FORGET_PASSWORD' })
				.then((token: any) => {
					data.token = token;
					this.submitForgetPassword(data);
				});
		});
	}

	submitForgetPassword = ({ email, token, emailType }: { email: string; token: string; emailType: string }) => {
		this.isLoading = true;
		this.formSubmittedSuccessfully = false;
		this.errorMsg = '';
		this.authService.forgetPassword({ email, token, emailType }).subscribe(
			() => {
				this.isLoading = false;
				this.formSubmittedSuccessfully = true;
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	};

	// on submit forget password form will send the data to forget password page
	onSubmit = () => {
		this.formData = this.form.value;
		if (this.forgetWhat === EXTERNAL_PAGES_CONSTANTS.PASSWORD) {
			this.formData.emailType = 'resetPassword';
		} else {
			this.formData.emailType = 'resetMFA';
		}
		this.forgetPasswordSubmitted(this.formData);
		this.isLoading = true;
	};

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
