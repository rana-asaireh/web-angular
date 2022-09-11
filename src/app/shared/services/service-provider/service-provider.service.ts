import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ActiveService, ServiceProvider, SmsSettings } from '@shared/models/service-provider.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SERVICE_PROVIDER_GROUPS } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class ServiceProviderService {
	constructor(private http: HttpClient) {}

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
}
