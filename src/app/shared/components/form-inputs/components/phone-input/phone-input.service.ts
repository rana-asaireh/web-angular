import { environment } from 'src/environments/environment';
import { apiPaths } from '@shared/api-paths';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class PhoneInputService {
	countyCodeObservable$ = new BehaviorSubject<boolean>(false);
	constructor(private http: HttpClient) {}

	lookupCurrentCountry(): Observable<any> {
		return this.http.get(`${apiPaths.settings.currentCountryLookup}`, {
			params: {
				token: environment.ipInfoKey,
				[SUPPRESS_ERRORS_FLAG]: 'true',
			},
		});
	}
}
