import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ActiveService, ServiceProvider, SmsSettings } from '@shared/models/service-provider.model';
import { Observable, combineLatest, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { LOGIN_PROVIDERS, SERVICE_PROVIDER_GROUPS } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, TEXT_BOX_INPUT_TYPE } from '@shared/constants/inputs';
import { USER_TYPES } from '@shared/constants/users';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class ServiceProviderService {
	optionalFields = ['post_logout_redirect_url'];
	inputsMap: {
		[key: string]: ({ key, loginProvider }: { key: string; loginProvider: ServiceProvider }) => DynamicInput;
	} = {
		private_key: ({ key, loginProvider }) => {
			return {
				key,
				label: `technical_settings.login_providers.${key}`,
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				answer: [loginProvider.required_fields[key]],
			};
		},
		allowed_user_types: ({ key, loginProvider }) => this.generateUserTypesInput({ key, loginProvider }),
		allowed_login_user_types: ({ key, loginProvider }) => this.generateUserTypesInput({ key, loginProvider }),
		allowed_signup_user_types: ({ key, loginProvider }) => this.generateUserTypesInput({ key, loginProvider }),
		access_request_required: ({ key, loginProvider }) =>
			this.generateSwitchInput({ key, value: loginProvider.required_fields[key] }),
		enabled: ({ key, loginProvider }) => {
			return {
				key,
				label: '',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					hideTopLabel: true,
					isSwitch: true,
				},
				value: !!loginProvider[key],
			};
		},
		use_backend_for_token_generation: ({ key, loginProvider }) =>
			this.generateSwitchInput({ key, value: loginProvider.required_fields[key] }),
		logout_from_sso: ({ key, loginProvider }) =>
			this.generateSwitchInput({ key, value: loginProvider.required_fields[key] }),
		default: ({ key, loginProvider }) => {
			return {
				key,
				label: `technical_settings.login_providers.${key}`,
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				value: loginProvider.required_fields[key],
				validations: {
					exists: !this.optionalFields.includes(key),
					isPassword: key === TEXT_BOX_INPUT_TYPE.PASSWORD,
				},
				answer: [loginProvider.required_fields[key]],
			};
		},
	};

	constructor(private http: HttpClient, private translateService: TranslateService) {}

	getSmsServiceProviders(): Observable<ServiceProvider[]> {
		return this.http
			.get(apiPaths.technical_settings.serviceProviders.replace('{group}', SERVICE_PROVIDER_GROUPS.SMS_SERVICES))
			.pipe(
				map((response: any) => {
					return response;
				}),
			);
	}

	getActiveService(group: string): Observable<ActiveService> {
		return this.http.get(apiPaths.technical_settings.getActiveService.replace('{group}', group)).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}

	updateSmsSettings(payload: SmsSettings): Observable<any> {
		return this.http.patch(apiPaths.technical_settings.updateSMS, payload);
	}

	getLoginProviders(): Observable<any> {
		return this.http.get(
			apiPaths.technical_settings.serviceProviders.replace('{group}', SERVICE_PROVIDER_GROUPS.LOGIN_PROVIDERS),
		);
	}

	updateLoginProviders(payload: ServiceProvider): Observable<any> {
		return this.http.patch(apiPaths.technical_settings.updateLogin, payload);
	}

	getPublicLoginProviders(): Observable<ActiveService[]> {
		return new Observable(subscribe => {
			this.http.get<ActiveService[]>(apiPaths.technical_settings.loginProviders).subscribe(providers => {
				combineLatest(providers.map(provider => this.validateSsoAccess({ ssoProvider: provider }))).subscribe(
					filteredProviders => {
						subscribe.next(filteredProviders.filter(provider => provider) as ActiveService[]);
					},
				);
			}, subscribe.error);
		});
	}

	generateLoginProviderInputs({
		loginProvider,
	}: {
		loginProvider: ServiceProvider;
	}): { [param: string]: DynamicInput } {
		const inputs: { [param: string]: DynamicInput } = {};
		inputs.enabled = this.inputsMap.enabled({ key: 'enabled', loginProvider });
		Object.keys(loginProvider.required_fields).forEach(key => {
			const input = (this.inputsMap[key] || this.inputsMap.default)({ key, loginProvider });
			inputs[key] = input;
		});

		return inputs;
	}

	/**
	 * Checks if the user has access to the SSO login link
	 * to hide/show the SSO login button
	 */
	validateSsoAccess({ ssoProvider }: { ssoProvider: ActiveService }): Observable<ActiveService | null> {
		if (![LOGIN_PROVIDERS.SSO, LOGIN_PROVIDERS.SAML_SSO].includes(ssoProvider.name)) {
			return of(ssoProvider);
		}
		const ssoLoginUrl = ssoProvider.required_fields?.login_url;
		return new Observable(subscribe => {
			fetch(ssoLoginUrl, { mode: 'no-cors' })
				.then(() => subscribe.next(ssoProvider))
				.catch(() => subscribe.next(null));
		});
	}

	generateUserTypesInput({ loginProvider, key }: { loginProvider: ServiceProvider; key: string }): DynamicInput {
		return {
			key,
			label: `technical_settings.login_providers.${key}`,
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			config: {
				multiple: true,
				isSearchable: false,
			},
			options: [USER_TYPES.ADMIN, USER_TYPES.JOB_SEEKER].map(userType => {
				return {
					_id: userType,
					option: this.translateService.instant(`signup.${userType}`),
				};
			}),
			validations: {
				exists: true,
			},
			answer: loginProvider.required_fields[key],
		};
	}

	generateSwitchInput({ key, value }: { key: string; value?: boolean }): DynamicInput {
		return {
			key,
			label: `technical_settings.login_providers.${key}`,
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				isSwitch: true,
				classes: 'align-content-around',
			},
			value: !!value,
		};
	}
}
