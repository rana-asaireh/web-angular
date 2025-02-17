import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ActiveService, ServiceProvider, SmsSettings } from '@shared/models/service-provider.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SERVICE_PROVIDER_GROUPS } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { USER_TYPES } from '@shared/constants/users';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class ServiceProviderService {
	inputsMap: {
		[key: string]: ({ field, loginProvider }: { field: string; loginProvider: ServiceProvider }) => DynamicInput;
	} = {
		private_key: ({ field, loginProvider }) => {
			return {
				key: field,
				label: `technical_settings.login_providers.${field}`,
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				answer: [loginProvider.required_fields[field]],
			};
		},
		allowed_user_types: ({ field, loginProvider }) => {
			return {
				key: field,
				label: `technical_settings.login_providers.${field}`,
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
				answer: loginProvider.required_fields[field],
			};
		},
		enabled: ({ field, loginProvider }) => {
			return {
				key: 'enabled',
				label: '',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					hideTopLabel: true,
					isSwitch: true,
				},
				value: !!loginProvider[field],
			};
		},
		default: ({ field, loginProvider }) => {
			return {
				key: field,
				label: `technical_settings.login_providers.${field}`,
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				value: loginProvider.required_fields[field],
				validations: {
					exists: true,
					isPassword: field === 'password',
				},
				answer: [loginProvider.required_fields[field]],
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

	getPublicLoginProviders(): Observable<any> {
		return this.http.get(apiPaths.technical_settings.loginProviders);
	}

	generateLoginProviderInputs({
		loginProvider,
	}: {
		loginProvider: ServiceProvider;
	}): { [param: string]: DynamicInput } {
		const inputs: { [param: string]: DynamicInput } = {};
		inputs.enabled = this.inputsMap.enabled({ field: 'enabled', loginProvider });
		Object.keys(loginProvider.required_fields).forEach(field => {
			const input = (this.inputsMap[field] || this.inputsMap.default)({ field, loginProvider });
			inputs[field] = input;
		});

		return inputs;
	}
}
