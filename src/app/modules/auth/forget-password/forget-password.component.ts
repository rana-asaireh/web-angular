import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, ParamMap } from '@angular/router';
@Component({
	selector: 'hyr-forget-password',
	templateUrl: './forget-password.component.html',
	styleUrls: ['./forget-password.component.scss'],
})
export class ForgetPasswordComponent implements OnInit {
	isLoading = false;
	formSubmittedSuccessfully = false;
	errorMsg = '';
	isPasswordExpired = false;

	constructor(private authService: AuthService, private activatedRoute: ActivatedRoute) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.isPasswordExpired = params.get('isPasswordExpired') === 'true' ? true : false;
		});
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
}
