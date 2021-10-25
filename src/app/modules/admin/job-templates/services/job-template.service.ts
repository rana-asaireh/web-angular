import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { JobTemplate } from '@shared/models/job-template.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobTemplateService {
	constructor(private http: HttpClient) {}

	// get all list
	get(filter = {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobTemplates.get}`, { params: filter });
	}

	// get template
	getTemplate(id = ''): Observable<JobTemplate> {
		return this.http.get(`${apiPaths.admin.jobTemplates.get}/${id}`) as Observable<JobTemplate>;
	}

	// submit template
	create(params = {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobTemplates.create}`, params);
	}

	// submit template
	update(id = '', params = {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobTemplates.update}`.replace('{id}', id), params);
	}

	// remove template
	delete(id: string = '', restore = false): Observable<any> {
		return this.http.delete(`${apiPaths.admin.jobTemplates.delete}?_restore=${restore}`.replace('{id}', id));
	}

	// get suggested job code
	getSuggestedJobCode(): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobTemplates.getSuggested}`);
	}
}
