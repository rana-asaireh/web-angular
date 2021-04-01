import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Stage } from '@shared/models/stage';

@Injectable({
	providedIn: 'root',
})
export class JobsService {
	constructor(private http: HttpClient, private userService: CurrentUserService) {}

	getJobs(): Observable<any> {
		const jobSeekerId = this.userService.getUserData().user._id;
		return this.http.get(`${apiPaths.jobSeeker.getJobs.replace('{jobSeekerId}', jobSeekerId)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getStagesList(): Observable<Stage[]> {
		return this.http.get(apiPaths.admin.talentAcquisition.stagesList).pipe(
			map((stages: any) => {
				return stages;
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

	getInterview(jobPostId: string, jobApplicationId: string): Observable<any> {
		return this.http
			.get(`${apiPaths.jobSeeker.interview}?job_post=${jobPostId}&job_application=${jobApplicationId}`)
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

	uploadDocument(applicationId: string, data: any): Observable<any> {
		return this.http
			.put(`${apiPaths.jobSeeker.uploadDocument.replace('{applicationId}', applicationId)}`, data)
			.pipe(
				map((res: any) => {
					return res;
				}),
			);
	}
}
