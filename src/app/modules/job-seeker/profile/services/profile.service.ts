import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class ProfileService {
	constructor(private http: HttpClient) {}

	profile(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}`).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}

	getFile(fileKey: string): Observable<any> {
		return this.http.get(`${apiPaths.files.getFile.replace('{file_key}', fileKey)}`, { responseType: 'blob' });
	}

	// submit skills modal data
	submitSkills(data: {}): Observable<any> {
		return this.http.put(apiPaths.jobSeeker.submitSkills, data);
	}
}
