import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { InviewsJob, InviewsJobResponse, InviewsJobView } from '@shared/models/inviews.model';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class InviewsService {
	constructor(private http: HttpClient) {}

	createJob(body: InviewsJob): Observable<InviewsJobResponse> {
		return this.http.post<InviewsJobResponse>(apiPaths.integrations.inviews.createInviewsJob, body);
	}

	getJobs(): Observable<{ docs: InviewsJobView[] }> {
		return this.http.get<InviewsJobView[]>(apiPaths.integrations.inviews.getJobs).pipe(
			map(data => {
				return {
					docs: data,
				};
			}),
		);
	}
}
