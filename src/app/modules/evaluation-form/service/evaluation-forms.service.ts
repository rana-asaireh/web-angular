import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormsService {
	constructor(private http: HttpClient) {}

	get(filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.evaluation_forms}`, { params: filter });
	}
	delete(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.evaluation_forms}/${id}`);
	}
}
