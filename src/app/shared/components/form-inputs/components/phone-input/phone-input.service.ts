import { environment } from 'src/environments/environment';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class PhoneInputService {
	constructor(private http: HttpClient) {}

	lookupCurrentCountry(): Observable<any> {
		return this.http.get(`${apiPaths.settings.currentCountryLookup}`, {
			params: {
				token: environment.ipInfoKey,
			},
		});
	}
}
