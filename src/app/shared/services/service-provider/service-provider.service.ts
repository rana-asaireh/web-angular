import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { SERVICE_PROVIDER_GROUPS } from '@shared/constants';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class ServiceProviderService {
	constructor(private http: HttpClient) {}

	getSmsServiceProviders(): Observable<ServiceProvider[]> {
		return this.http
			.get(apiPaths.technical_settings.service_providers.replace('{group}', SERVICE_PROVIDER_GROUPS.SMS_SERVICES))
			.pipe(
				map((response: any) => {
					return response;
				}),
			);
	}
}
