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
				// TODO: code below kept for the update fields tickets
				// result.steps?.map((step: any) => {
				// 	step.sections.map((section: {name: '' ,fields: any}) => {
				// 		if (section.fields.length) {
				// 			section.fields?.map((field: any) => {
				// 				if (field) {
				// 					const name = Object.keys(field)[0];
				// 					const value = Object.values(field)[0];
				// 					if (name && value && this.result) {
				// 						this.result[name] = value;
				// 					}
				// 				}
				// 			})
				// 		} else {
				// 			const name = Object.keys(section.fields)[0];
				// 			const value = Object.values(section.fields)[0];
				// 			this.result[name] = value;
				// 		}
				// 	});
				// });
				// return this.result;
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
