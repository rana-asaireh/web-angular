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
	updateStatus(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.skills.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteStatus(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.skills.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
