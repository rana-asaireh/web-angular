import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerSettingsService {
	constructor(private http: HttpClient) {}

	/**
	 * Submit a request to change the password
	 * @return Observable
	 */
	changePassword(changePasswordData: any): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.changePassword, changePasswordData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
