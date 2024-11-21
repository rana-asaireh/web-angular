import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
@Injectable({
	providedIn: 'root',
})
export class SkillsService {
	constructor(private http: HttpClient) {}

	createStatus(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.skills.create.replace('{type}', type)}`, {
			name,
			type,
			order,
			job_seeker: name,
			job_post: name,
		});
	}
}
