import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormService {
	constructor(private http: HttpClient) {}

	getRegistrationFormList(): Observable<RegistrationForm[]> {
		return this.http.get(`${apiPaths.jobSeeker.getRegistrationFormsList}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	activateRegistrationForm(registrationFormId: string): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.activateRegistrationForm, {
			registration_form: registrationFormId,
		});
	}
}
