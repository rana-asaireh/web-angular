import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { SuggestedJobItem, SuggestedJobs } from '@shared/models/suggested-jobs.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { City } from '@shared/models/countries-and-cities.model';
import { APPLICATION_TYPES } from '@shared/constants/application';

@Injectable({
	providedIn: 'root',
})
export class JobsService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getMyJobs(jobSeekerId: string, params = {}): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.getJobs.replace('{jobSeekerId}', jobSeekerId)}`, { params }).pipe(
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

	getActiveInterview(applicationId: string, params: any): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.interview.replace('{id}', applicationId), { params }).pipe(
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

	getMyJobsStatistics({ params }: { params: { [key: string]: string } }): Observable<StatisticsItem[]> {
		return this.http
			.get(apiPaths.jobSeeker.myJobsStatistics, {
				params: { ...params, type: APPLICATION_TYPES.JOB_APPLICATION },
			})
			.pipe(
				map((data: any) => {
					return data as StatisticsItem[];
				}),
			);
	}

	getMyCoursesStatistics({ params }: { params: { [key: string]: string } }): Observable<StatisticsItem[]> {
		return this.http
			.get(apiPaths.jobSeeker.myJobsStatistics, {
				params: { ...params, type: APPLICATION_TYPES.COURSE_APPLICATION },
			})
			.pipe(
				map((data: any) => {
					return data as StatisticsItem[];
				}),
			);
	}

	getSuggestedJobs(page: number): Observable<SuggestedJobs> {
		const currentLanguage = this.currentUserService.getCurrentLanguage();
		return this.http.get(`${apiPaths.jobSeeker.suggestedJobs}?page=${page}`).pipe(
			map((data: any) => {
				if (currentLanguage !== LANGUAGE.EN) {
					data.docs?.forEach((item: SuggestedJobItem) => {
						translateDropDownField(item?.job_post?.extra_details?.job_country);
						item?.job_post?.extra_details?.job_city?.forEach((jobCity: City) => {
							translateDropDownField(jobCity);
						});
					});
				}
				return data as SuggestedJobs;
			}),
		);
	}
}
