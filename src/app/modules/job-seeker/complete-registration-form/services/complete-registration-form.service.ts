import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class CompleteRegistrationFormService {
	constructor(private http: HttpClient) {}

	/**
	 * get complete signup form schema
	 * @return Observable
	 */
	getFormSchema(): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getCompleteSignupSchema).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	checkFieldAvailable(fieldName: string, fieldsArray: any = []): boolean {
		return fieldsArray.filter((field: any) => field.name === fieldName);
	}
}
