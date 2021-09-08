import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerJobsService {
	constructor(private http: HttpClient) {}

	mainInfoList: any[] = [];
	optionsList: any[] = [];

	/**
	 * get all jobs items
	 * @return Observable
	 */
	getJobsList(page: number, params: { name: string; value: string }[] = []): Observable<any> {
		let httpParams = new HttpParams();
		params.forEach(param => {
			httpParams = httpParams.append(param.name, param.value);
		});
		return this.http.get(`${apiPaths.jobSeeker.jobPost}?page=${page}`, { params: httpParams }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
	/**
	 * get all jobs items
	 * @return Observable
	 */
	getPublicJobsList(params: {}): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.publicJobPost}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * filter jobs list
	 * @return Observable
	 */
	filterJobsList(query: any): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.filterJobs}${query}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get job details
	 * @return Observable
	 */
	getJobDetails(id: string | null): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.jobDetails.replace('{id}', id as string)}`).pipe(
			map((details: any) => {
				return details;
			}),
		);
	}

	/**
	 * apply for job
	 * @return Observable
	 */
	applyForJob(id: string | null, questionnaireAnswers: DynamicInput | null): Observable<any> {
		return this.http
			.post(apiPaths.jobSeeker.applyForJob, { job_post: id, questionnaire: questionnaireAnswers })
			.pipe(
				map((details: any) => {
					return details;
				}),
			);
	}

	resetMainInfoArray(): void {
		this.mainInfoList = [];
	}

	// generate main info formatted array
	generateMainInfoData(name: string, extraDetails: any, preferable: any): any {
		if (
			name === 'years_of_experience' &&
			extraDetails?.years_of_experience_from &&
			extraDetails?.years_of_experience_to
		) {
			this.mainInfoList.push({
				label: name,
				value: `${extraDetails?.years_of_experience_from} - ${extraDetails?.years_of_experience_to} Years`,
			});
		} else if (
			name === 'monthly_salary_range' &&
			extraDetails?.expected_monthly_salary_from &&
			extraDetails?.expected_monthly_salary_to
		) {
			this.mainInfoList.push({
				label: name,
				value: `${extraDetails?.expected_monthly_salary_from} - ${extraDetails?.expected_monthly_salary_to}`,
			});
		} else if (name === 'languages') {
			this.mainInfoList.push({
				label: name,
				value: preferable.languages.map((language: any) => {
					return ` ${language.job_post}`;
				}),
			});
		} else if (name === 'gender' || (name === 'marital_status' && preferable[name]?.job_post)) {
			this.mainInfoList.push({
				label: name,
				value: preferable[name]?.job_post,
			});
		} else if (name === 'driving_license') {
			this.mainInfoList.push({
				label: name,
				value: preferable[name],
			});
		} else if (name === 'joining_date') {
			this.mainInfoList.push({
				label: name,
				value: extraDetails?.joining_date || null,
			});
		} else {
			this.mainInfoList.push({
				label: name,
				value: extraDetails[name]?.job_post,
			});
		}

		return this.mainInfoList;
	}

	/**
	 * get list of main job info cards
	 * @return Observable
	 */
	getMainInfoList(): Promise<any> {
		return new Promise(resolve => {
			resolve(this.mainInfoList);
		});
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			listArray.map((item: any) => {
				this.optionsList.push({
					id: item._id,
					name: item.job_seeker,
				});
				resolve(this.optionsList);
			});
		});
	}

	/**
	 * withdraw job application
	 * @return Observable
	 */
	withdrawJobApplication(id: string): Observable<any> {
		return this.http.delete(apiPaths.jobSeeker.withdrawJobApplication.replace('{id}', id));
	}
}
