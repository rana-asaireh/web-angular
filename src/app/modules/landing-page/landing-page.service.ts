import { Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class LandingPageService {
	constructor(private http: HttpClient) {}

	getPublicJobPostAndApplicationsStatus(): Observable<
		readonly [{ total_published_jobs: number }, { total_job_applications: number }]
	> {
		return forkJoin(
			this.http.get<{ total_published_jobs: number }>(apiPaths.dashboard.getJobStatusCount),
			this.http.get<{ total_job_applications: number }>(apiPaths.dashboard.getApplicationCount),
		);
	}
}
