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
		return this.http.get(`${apiPaths.jobSeeker.getRegistrationFormsList}?selected=true`).pipe(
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

	/**
	 * get the selected registration form
	 * @return Observable
	 */
	// TODO :: to enhance the name
	getRegistrationFormStep(activeStep: number): Observable<any> {
		console.log(activeStep);
		// TODO :: make step number dynamic
		return this.http.get(`${apiPaths.jobSeeker.registrationForm.getStepData}/${activeStep}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get job seeker data
	 * @return Observable
	 */
	getRegistrationFormData(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}`).pipe(
			map((data: any) => {
				return {
					...data,
					...data.custom_fields,
				};
			}),
		);
	}

	/**
	 * Submit registration firm step
	 * @return Observable
	 */
	submitRegistrationFormStep(payload: any): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitProfileStepData, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
