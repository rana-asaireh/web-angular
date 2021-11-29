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

	/**
	 * get the selected registration form
	 * @return Observable
	 */
	// getActiveRegistrationForm(order: number): Observable<any> {
	//     return this.http.get(`${apiPaths.jobSeeker.getCompleteSignupValues}/1`).pipe(
	//         map((data: any) => {
	//             data.sections.map((data: any) => {
	//                 console.log(data);
	//             });
	//
	//             // return { sectionSchema: data, stepSectionsValues: this.stepSectionsValues };
	//         }),
	//     );
	// }
}
