import { Component, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EventEmitter } from '@angular/core';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { AuthService } from '../../auth.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
	actions,
	MultiFactorAuthenticationModalComponent,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { LOGIN_PROVIDERS } from '@shared/constants/general';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-login-form',
	templateUrl: './login-form.component.html',
	styleUrls: ['./login-form.component.scss'],
})
export class LoginFormComponent implements OnInit {
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() loginProviders: ServiceProvider[] = [];
	@Input() isPasswordExpired = false;
	@Input() isDefaultAuthVisible = false;
	@Input() isUaePass = false;
	@Input() uaePassLoginProvider?: ServiceProvider;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() expiredLinkClicked = new EventEmitter<any>();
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
		validation: { required: true, min: 8 },
	});
	rememberMe: InputBase<boolean> = new Checkbox({
		value: true,
		key: 'rememberMe',
		label: 'login.remember_me',
		config: { hideTopLabel: true },
	});
	formData: { email: string; password: string; token: string } = {
		email: '',
		password: '',
		token: '',
	};
	websiteSettings!: WebsiteSettings;
	LOGIN_PROVIDERS = LOGIN_PROVIDERS;
	currentLanguage = LANGUAGE.EN;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private authService: AuthService,
		private modalService: NgbModal,
		private websiteSettingService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		// generate the login form
		this.form = this.inputsGenerator.generateFormGroup([this.email, this.password, this.rememberMe]);
		this.websiteSettingService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
	}

	// on submit login form will send the data to login page
	onSubmit = () => {
		if (this.form.valid) {
			this.formData = this.form.value;
			this.formSubmitted.emit(this.formData);
			this.isLoading = true;
		}
	};

	openMfaModal(data: any): void {
		const model = this.modalService.open(MultiFactorAuthenticationModalComponent);
		model.componentInstance.qrCode = data?.qrcode;
		model.componentInstance.user = data?.user;
		model.componentInstance.action = actions.verifyMultiFactorAuthentication;
		this.isLoading = false;
		model.result.then(result => {
			if (result) {
				this.formSubmitted.emit(this.formData);
				this.isLoading = true;
			}
		});
	}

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
		} else if (loginProvider.name === LOGIN_PROVIDERS.SAML_SSO) {
			this.loginWithSaml();
		}
	}

	loginWithUaePass(): void {
		if (this.uaePassLoginProvider) {
			window.location.href = `${
				this.uaePassLoginProvider.required_fields?.url
			}/idshub/authorize?response_type=code&client_id=${
				this.uaePassLoginProvider.required_fields?.client_id
			}&scope=urn:uae:digitalid:profile:general&state=HnlHOJTkTb66Y5H&redirect_uri=${
				window.location.origin
			}/auth/uae-pass&acr_values=urn:safelayer:tws:policies:authentication:level:low&ui_locales=${this.currentUserService.getCurrentLanguage()}`;
		}
	}

	loginWithSaml(): void {
		this.authService.getSamlLoginUrl().subscribe((url: { login_url: string }) => {
			window.location.href = url.login_url;
		});
	}
}
