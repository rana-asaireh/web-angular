import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { SuggestedJobs } from '@shared/models/suggested-jobs.model';

@Injectable({
	providedIn: 'root',
})
export class JobsService {
	constructor(private http: HttpClient) {}

	getMyJobs(jobSeekerId: string): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.getJobs.replace('{jobSeekerId}', jobSeekerId)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getTeamFeeds(applicationId: string): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.talentAcquisition.teamFeeds.replace('{applicationId}', applicationId)}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getActiveInterview(jobPostId: string, jobApplicationId: string): Observable<any> {
		return this.http
			.get(
				`${apiPaths.jobSeeker.interview}?job_post=${jobPostId}&job_application=${jobApplicationId}&active_interview=active`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	acceptOrRejectInterview(interviewId: string, body: any): Observable<any> {
		return this.http.put(`${apiPaths.jobSeeker.interviewAction.replace('{id}', interviewId)}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	uploadDocument(applicationId: string, data: any[]): Observable<any> {
		return this.http
			.put(`${apiPaths.jobSeeker.uploadDocument.replace('{applicationId}', applicationId)}`, data)
			.pipe(
				map((res: any) => {
					return res;
				}),
			);
	}

	getMyJobsStatistics(): Observable<StatisticsItem[]> {
		return this.http.get(apiPaths.jobSeeker.myJobsStatistics).pipe(
			map((data: any) => {
				return data as StatisticsItem[];
			}),
		);
	}

	getSuggestedJobs(page: number): Observable<SuggestedJobs> {
		return this.http.get(`${apiPaths.jobSeeker.suggestedJobs}?page=${page}`).pipe(
			map((data: any) => {
				return data as SuggestedJobs;
			}),
		);
	}
}
