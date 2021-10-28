import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormService {
	constructor(private http: HttpClient) {}

	getRegistrationFormList(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.getRegistrationFormsList}`);
	}

	getActiveRegistrationForm(registrationFormId: string): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.getActiveRegistrationForm, {
			registration_form: registrationFormId,
		});
	}
}
