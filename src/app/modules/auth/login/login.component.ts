import { Component, OnInit, NgZone, OnDestroy, Input } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { UaePassUser, UserData } from '@shared/models/user.model';
import { ActiveService } from '@shared/models/service-provider.model';
import { LOGIN_PROVIDERS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import {
	MultiFactorAuthenticationModalComponent,
	actions,
} from '@shared/components/multi-factor-authentication-modal/multi-factor-authentication-modal.component';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { MultiFactorAuthenticationEmailModalComponent } from '@shared/components/multi-factor-authentication-email-modal/multi-factor-authentication-email-modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { UaePassModalComponent } from './uae-pass-modal/uae-pass-modal.component';
import { LOGIN_USER_TYPES } from '@shared/constants/users';
import { Subscription } from 'rxjs';

import { RecaptchaService } from '../recaptcha.service';
import { NafathLoginModalComponent } from './nafath-login-modal/nafath-login-modal.component';
import { GlobalSyncService } from '@shared/services/global-sync.service';
import { identifyUser } from '../../../hyperdx-initializer';
@Component({
	selector: 'hyr-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
	@Input() adminView = false;
	isLoading = false;
	errorMsg = '';
	returnUrl = '';
	loginProviders: ServiceProvider[] = [];
	form: FormGroup = new FormGroup({});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'login.email',
		placeholder: 'login.email_placeholder',
		validation: { required: true },
	});
	password: InputBase<string> = new TextBox({
		key: 'password',
		label: 'login.password',
		type: 'password',
		placeholder: 'login.enter_your_password',
		validation: { required: true, min: 8 },
		config: { hideTopLabel: true },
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
	LOGIN_PROVIDERS = LOGIN_PROVIDERS;
	sessionInterruptedError = false;
	InviewsAccountInActiveError = false;
	accountBannedError = false;
	isPasswordExpired = false;
	RESET_PASSWORD = 'resetPassword';
	websiteSettings!: WebsiteSettings;
	currentLanguage = LANGUAGE.EN;
	uaePassAccessToken?: string;
	isDefaultAuthVisible = false;
	queryParamsSubscription?: Subscription;
	uaePassLoginProvider?: ServiceProvider;
	isUaePass = false;
	SSO = LOGIN_PROVIDERS.SSO;
	SAML_SSO = LOGIN_PROVIDERS.SAML_SSO;
	signupRoute = '';

	constructor(
		private authService: AuthService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private inputsGenerator: InputsGeneratorService,
		private serviceProviderService: ServiceProviderService,
		private modalService: NgbModal,
		private ngZone: NgZone,
		private websiteSettingsService: WebsiteSettingsService,
		private recaptchaService: RecaptchaService,
		private globalSync: GlobalSyncService,
	) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript();
		// generate the login form
		this.form = this.inputsGenerator.generateFormGroup([this.email, this.password, this.rememberMe]);
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.sessionInterruptedError = params.get('isSessionInterrupted') === 'true';
			this.accountBannedError = params.get('isAccountBanned') === 'true';
			this.InviewsAccountInActiveError = params.get('isInviewsAccountInactive') === 'true';
			this.isUaePass = !!params.get('token');
			const redirectAfterRegistration = params.get('redirectAfterRegistration');
			if (redirectAfterRegistration) {
				this.authService.setRedirectUrlAfterRegistration(redirectAfterRegistration);
			}
		});
		const confirmationToken = this.activatedRoute.snapshot.paramMap.get('confirmation-token');
		this.returnUrl = this.activatedRoute.snapshot.queryParams.returnUrl || '';
		if (confirmationToken) {
			this.authService.confirmAccount(confirmationToken).subscribe(
				(result: { confirmed: boolean }) => {
					if (result.confirmed) {
						this.toastService.show(this.translateService.instant('login.confirmation_success'), {
							classname: 'bg-success text-light',
						});
					}
					this.router.navigate(['/auth'], { replaceUrl: true });
				},
				() => {},
			);
		} else if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.currentUserService.redirectToDefaultPage();
		}
		const type = this.activatedRoute.snapshot.queryParams.type;
		if (type === LOGIN_PROVIDERS.LINKEDIN) {
			this.linkedinLogin(this.activatedRoute.snapshot.queryParams.code);
		}
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.signupRoute = this.authService.getSignupRoute({
			isMultiEmployerEnabled: this.websiteSettings?.multi_employer_enabled,
		});
		this.isDefaultAuthVisible =
			this.websiteSettings.login_and_signup_section_visibility ||
			this.activatedRoute?.snapshot?.queryParams?.login === LOGIN_USER_TYPES.ADMIN;
		this.loadLoginProviders();
		this.currentLanguage = this.currentUserService.getCurrentLanguage();
	}

	ngOnDestroy(): void {
		if (this.queryParamsSubscription) {
			this.queryParamsSubscription.unsubscribe();
		}
		this.recaptchaService.removeRecaptchaScript();
	}

	loadLoginProviders(): void {
		this.serviceProviderService.getPublicLoginProviders().subscribe((data: ActiveService[]) => {
			const isSeparateAdminLoginEnabled = this.websiteSettings.separate_users_login_enabled;
			const routePath = this.activatedRoute.routeConfig?.path;
			const providers = this.getProviders(data);
			if (providers[LOGIN_PROVIDERS.SSO]) {
				this.initializeSSO(providers.sso);
			}

			if (routePath === 'uae-pass' && providers[LOGIN_PROVIDERS.UAE_PASS]) {
				this.initUaePass();
			}
			if (this.adminView) {
				this.loginProviders = data.filter(provider => [LOGIN_PROVIDERS.SSO].includes(provider.name));
			} else {
				if (providers[LOGIN_PROVIDERS.FACEBOOK]) {
					this.loadFacebookScript(providers[LOGIN_PROVIDERS.FACEBOOK]);
				}
				this.uaePassLoginProvider = providers[LOGIN_PROVIDERS.UAE_PASS];
				this.loginProviders = data.filter(({ name }) =>
					this.isDefaultAuthVisible ? name !== LOGIN_PROVIDERS.UAE_PASS : LOGIN_PROVIDERS.SSO === name,
				);

				if (isSeparateAdminLoginEnabled) {
					this.loginProviders = this.loginProviders.filter(
						({ name }) => ![LOGIN_PROVIDERS.SAML_SSO, LOGIN_PROVIDERS.SSO].includes(name),
					);
				}
			}

			if (routePath === 'saml') {
				this.initSamlLogin();
			}
		});
	}

	getProviders(serviceProviders: ActiveService[]): { [key: string]: ActiveService } {
		const providers: { [key: string]: ActiveService } = {};
		serviceProviders.forEach(provider => {
			providers[provider.name] = provider;
		});
		return providers;
	}

	loadFacebookScript(facebook: ServiceProvider): void {
		const initFuncName = 'fbAsyncInit';
		window[initFuncName] = () => {
			FB.init({
				appId: facebook.required_fields.app_id,
				autoLogAppEvents: true,
				xfbml: true,
				version: 'v12.0',
			});
		};
		const facebookScript = document.createElement('script');
		facebookScript.src = 'https://connect.facebook.net/en_US/all.js';
		facebookScript.async = true;
		facebookScript.defer = true;
		facebookScript.crossOrigin = 'anonymous';
		document.head.appendChild(facebookScript);
	}

	initializeSSO(ssoProvider: ActiveService): void {
		this.authService.initSso(ssoProvider).subscribe(() => {
			if (this.activatedRoute.routeConfig?.path === 'sso') {
				this.isLoading = true;
				this.errorMsg = '';
				this.authService.ssoLogin({ ssoProvider }).subscribe(
					(userData: UserData | null) => {
						if (userData) {
							this.isLoading = false;
							this.authService.onLoginPassed(this.returnUrl);
						}
					},
					error => {
						this.isLoading = false;
						this.errorMsg = this.checkAndModifyErrorMessageTranslation(error?.error?.message);
					},
				);
			}
		});
	}

	initUaePass(): void {
		this.uaePassAccessToken = undefined;
		if (this.queryParamsSubscription) {
			this.queryParamsSubscription.unsubscribe();
		}
		this.queryParamsSubscription = this.activatedRoute.queryParams.subscribe(queryParams => {
			if (queryParams.code) {
				this.isLoading = true;
				this.authService.uaePassLogin(queryParams.code).subscribe(
					(userData: UserData | UaePassUser) => {
						if ('user' in userData && userData.user) {
							this.authService.onLoginPassed(this.returnUrl);
						} else {
							const modal = this.modalService.open(UaePassModalComponent, {
								size: 'lg',
								centered: true,
								backdrop: 'static',
							});
							modal.componentInstance.user = userData as UaePassUser;
							modal.componentInstance.companyName = this.websiteSettings.company_name;
						}
						this.isLoading = false;
					},
					() => {
						this.authService.uaePassLogout(this.websiteSettings);
					},
				);
			} else if (queryParams.token) {
				this.uaePassAccessToken = queryParams.token;
			} else if (queryParams.error) {
				const currentLanguage = this.currentUserService.getCurrentLanguage();
				// wait translations till available
				this.translateService.use(currentLanguage).subscribe(() => {
					this.toastService.show(this.translateService.instant(`login.user_cancelled_login`), {
						classname: 'bg-danger text-light',
					});
					setTimeout(() => {
						this.router.navigate([], {
							queryParams: {
								error: null,
								state: null,
								sp: null,
								tenantDomain: null,
							},
							queryParamsHandling: 'merge',
						});
					}, TOAST_DEFAULT_DELAY);
				});
			} else if (queryParams.error_description) {
				this.toastService.show(queryParams.error_description, {
					classname: 'bg-danger text-light',
				});
			}
		});
	}

	initSamlLogin(): void {
		if (this.queryParamsSubscription) {
			this.queryParamsSubscription.unsubscribe();
		}
		this.queryParamsSubscription = this.activatedRoute.queryParams.subscribe(queryParams => {
			if (queryParams.saml_response_id) {
				this.isLoading = true;
				const samlProvider = this.loginProviders.find(provider => provider.name === LOGIN_PROVIDERS.SAML_SSO);
				if (samlProvider) {
					this.authService
						.samlLogin({ samlResponseId: queryParams.saml_response_id, samlProvider })
						.subscribe(
							loginData => {
								if (loginData) {
									this.authService.onLoginPassed(this.returnUrl);
								}
							},
							() => {
								this.isLoading = false;
							},
						);
				}
			}
		});
	}

	submitLogin = (loginData: any) => {
		this.isLoading = true;
		this.errorMsg = '';
		loginData.uae_pass_token = this.uaePassAccessToken;
		this.authService[this.adminView ? 'adminLogin' : 'login'](loginData).subscribe(
			(data: { userData: UserData; rememberMe: boolean }) => {
				this.isLoading = false;
				if (!this.checkMFA(data)) {
					// Cookie setting is now handled automatically by CurrentUserService
					this.setUserData(data.userData, data.rememberMe);
				}
			},
			error => {
				this.isLoading = false;
				this.errorMsg = this.checkAndModifyErrorMessageTranslation(error?.error?.message);
				// to navigate to forget password page if the password lifetime expired
				if (this.errorMsg === 'please_reset_your_password') {
					this.isPasswordExpired = true;
				}
			},
		);
	};

	loginFormSubmitted = (loginData: any) => {
		this.recaptchaService.executeRecaptcha({ action: 'LOGIN' }).then(({ token }) => {
			loginData.token = token;
			this.authService.getCryptoSettings().subscribe(encryptionSettings => {
				const password = this.authService.encryptValue({
					value: loginData.password,
					cryptoSettings: encryptionSettings,
				});
				this.submitLogin({ ...loginData, password });
			});
		});
	};

	linkedinLogin = (code: string): void => {
		if (!code) {
			return;
		}
		this.isLoading = true;
		this.authService.linkedinLogin(code).subscribe(
			() => {
				this.authService.onLoginPassed(this.returnUrl);
			},
			error => {
				this.isLoading = false;
				this.errorMsg = this.checkAndModifyErrorMessageTranslation(error?.error?.message);
			},
		);
	};

	facebookLoginSubmitted = (): void => {
		this.authService.getFacebookInformation().subscribe(
			(data: { email?: string; accessToken: string }) => {
				if (!data.email) {
					this.ngZone.run(() => {
						this.openEmailDialog(data.accessToken);
					});
				} else {
					this.continueWithFacebookLogin({ access_token: data.accessToken });
				}
			},
			error => {
				this.toastService.show(this.translateService.instant(`validation.${error.error.message}`), {
					classname: 'bg-danger text-light',
				});
			},
		);
	};

	openEmailDialog(accessToken: string): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.header = this.translateService.instant('login.enter_your_email');
		modal.componentInstance.body = `<h5 class="mb-4">${this.translateService.instant(
			'login.no_email_found_please_enter_your_email',
		)}</h5>`;
		modal.componentInstance.type = MODAL_TYPES.FORM;
		modal.componentInstance.inputs = [
			{
				key: 'email',
				label: 'login.email',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				validations: {
					exists: true,
					email: true,
				},
			},
		];
		modal.result
			.then((result: { email: string }) => {
				this.continueWithFacebookLogin({
					access_token: accessToken,
					email: result.email,
				});
			})
			.catch(() => {});
	}

	continueWithFacebookLogin(data: { access_token: string; email?: string }): void {
		this.errorMsg = '';
		this.isLoading = true;
		this.authService.facebookLogin(data).subscribe(
			(userData: UserData) => {
				// If user is confirmed continue with login
				if (userData.user.confirmed) {
					this.authService.onLoginPassed(this.returnUrl);
				} else {
					this.toastService.show(this.translateService.instant('validation.please_confirm_your_account'), {
						classname: 'bg-warning text-light',
					});
				}
				this.isLoading = false;
				this.globalSync.broadcast('auth-change', { redirectTo: this.currentUserService.getUserDefaultPage() });
			},
			error => {
				this.errorMsg = this.checkAndModifyErrorMessageTranslation(error?.error?.message);
				this.isLoading = false;
			},
		);
	}

	checkMFA(data: { userData: any; rememberMe: boolean }): boolean {
		if (
			data.userData.qr_code ||
			(data.userData.user.multi_factor_authentication_enabled &&
				!this.websiteSettings.enable_multi_factor_authentication_through_email) ||
			data.userData?.user?.check_mfa
		) {
			this.openMfaModal(data);
			return true;
		}
		return false;
	}

	// on submit login form will send the data to login page
	onSubmit = () => {
		if (this.form.valid) {
			this.formData = this.form.value;
			this.loginFormSubmitted(this.formData);
			this.isLoading = true;
		}
	};

	openMfaModal(data: { userData: any; rememberMe: boolean }): boolean {
		if (this.websiteSettings.enable_multi_factor_authentication_through_email) {
			const modal = this.modalService.open(MultiFactorAuthenticationEmailModalComponent, { centered: true });
			modal.componentInstance.userId = data?.userData?.user?._id;
			modal.componentInstance.email = data?.userData?.user?.email;
			this.isLoading = false;
			modal.result.then(result => {
				if (result) {
					this.setUserData(data.userData, data.rememberMe);
				}

				return false;
			});
			return false;
		} else {
			const modal = this.modalService.open(MultiFactorAuthenticationModalComponent, { centered: true });
			modal.componentInstance.userId = data?.userData?.user._id;
			modal.componentInstance.qrCode = data?.userData?.qr_code;
			modal.componentInstance.user = data?.userData?.user;
			modal.componentInstance.action = actions.verifyMultiFactorAuthentication;
			this.isLoading = false;
			modal.result.then(result => {
				if (result) {
					this.setUserData(data.userData, data.rememberMe);
					if (!data.userData.user.multi_factor_authentication_enabled) {
						this.currentUserService.setMultiFactorAuthentication({
							isMfaEnabled: true,
						});
					}
				}

				return false;
			});
			return false;
		}
	}

	loginByProvider(loginProvider: ServiceProvider): void {
		if (this.isLoading) {
			return;
		}
		if (loginProvider.name === LOGIN_PROVIDERS.FACEBOOK) {
			this.facebookLoginSubmitted();
		} else if (loginProvider.name === LOGIN_PROVIDERS.LINKEDIN) {
			window.location.href = `https://www.linkedin.com/uas/oauth2/authorization?response_type=code&client_id=${loginProvider.required_fields.client_id}&redirect_uri=${window.location.href}?type=linkedin&scope=r_liteprofile r_emailaddress`;
		} else if (loginProvider.name === LOGIN_PROVIDERS.SSO) {
			this.authService.loginToSSO();
		} else if (loginProvider.name === LOGIN_PROVIDERS.SAML_SSO) {
			this.loginWithSaml();
		} else if (loginProvider.name === LOGIN_PROVIDERS.NAFATH) {
			this.loginWithNafath();
		}
	}

	loginWithNafath(): void {
		this.modalService.open(NafathLoginModalComponent);
	}

	setUserData(data: any, rememberMe: boolean): void {
		this.currentUserService.setUserData(data, rememberMe, true, () => {
			this.currentUserService.pushLoginEventToDataLayer();
			identifyUser(data?.user?.email, data?.user?.full_name || `${data?.user?.first_name} ${data?.user?.last_name}`);
			this.authService.onLoginPassed(this.returnUrl);
			this.globalSync.broadcast('auth-change', { redirectTo: this.currentUserService.getUserDefaultPage() });
		});
	}

	onResetLinkClicked(event: string): void {
		const data = {
			email: event,
			token: '',
			emailType: this.RESET_PASSWORD,
		};
		this.recaptchaService.executeRecaptcha({ action: 'FORGET_PASSWORD' }).then(({ token }) => {
			data.token = token;
			this.authService.forgetPassword(data).subscribe(() => {
				this.toastService.show('login.reset_link_sent_success_message', {
					classname: 'bg-success text-light',
				});
			});
		});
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

	checkAndModifyErrorMessageTranslation(errorMessage: string): string {
		const translationKey = `validation.${errorMessage}`;
		const translationMessage = this.translateService.instant(translationKey);
		return [translationKey, ''].includes(translationMessage) ? errorMessage : translationMessage;
	}
}
